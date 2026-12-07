'use client'

import Link from 'next/link'
import { ArrowRight, Award, Ruler, Truck, HeartHandshake } from 'lucide-react'
import Hero from '@/components/home/Hero'
import Promotions from '@/components/home/Promotions'
import Testimonials from '@/components/home/Testimonials'
import SectionHeading from '@/components/ui/SectionHeading'
import CollectionGrid from '@/components/ui/CollectionGrid'
import ProductGrid from '@/components/product/ProductGrid'
import { useProducts, useProjects } from '@/lib/hooks'
import { resolveMediaUrl } from '@/lib/api'
import { BRAND, WHATSAPP_NUMBER } from '@/lib/constants'
import { buildWhatsAppUrl } from '@/lib/helpers'

const VALUES = [
  { icon: Award, title: 'Quality you can feel', text: 'Solid materials and meticulous joinery built to last.' },
  { icon: Ruler, title: 'Made to measure', text: 'Every piece tailored to your space, taste and budget.' },
  { icon: Truck, title: 'Reliable delivery', text: 'Countrywide delivery and careful installation.' },
  { icon: HeartHandshake, title: 'Service that cares', text: 'Friendly guidance from first sketch to final fit-out.' }
]

export default function HomePage() {
  const { data: productsData } = useProducts({ featured: true, per_page: 8 })
  const { data: projectsData } = useProjects({ featured: true })

  const featuredProducts = productsData?.data?.products || []
  const projects = projectsData?.data || []

  return (
    <>
      <Hero />

      {/* Collections */}
      <section className="section">
        <div className="container-custom">
          <SectionHeading
            align="left"
            eyebrow="Shop by collection"
            title="Furniture for every smart space"
            description="Home is at the heart of what we do, and we also furnish hotels, restaurants, offices and outdoor areas with the same care."
          />
          <div className="mt-10">
            <CollectionGrid />
          </div>
        </div>
      </section>

      {/* Promotions */}
      <Promotions />

      {/* Featured products */}
      {featuredProducts.length > 0 && (
        <section className="bg-white py-16 md:py-24">
          <div className="container-custom">
            <div className="mb-8 flex items-end justify-between gap-4">
              <SectionHeading align="left" eyebrow="Featured" title="Signature pieces" />
              <Link href="/category?slug=home" className="hidden shrink-0 text-sm font-medium text-brand hover:underline sm:block">
                View all <ArrowRight className="inline" size={16} />
              </Link>
            </div>
            <ProductGrid products={featuredProducts.slice(0, 8)} columns={4} />
          </div>
        </section>
      )}

      {/* Values */}
      <section className="section">
        <div className="container-custom">
          <SectionHeading eyebrow="Why Eako" title={`The ${BRAND.name} difference`} />
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-line bg-white p-6 shadow-sm">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-sage text-brand">
                  <Icon size={24} />
                </span>
                <h3 className="mt-4 font-heading text-lg text-ink">{title}</h3>
                <p className="mt-2 text-sm text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <Testimonials />

      {/* Projects preview */}
      {projects.length > 0 && (
        <section className="bg-white py-16 md:py-24">
          <div className="container-custom">
            <div className="mb-8 flex items-end justify-between gap-4">
              <SectionHeading align="left" eyebrow="Our work" title="Recent projects" />
              <Link href="/projects" className="hidden shrink-0 text-sm font-medium text-brand hover:underline sm:block">
                All projects <ArrowRight className="inline" size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {projects.slice(0, 3).map((project) => {
                const image = resolveMediaUrl(project.images?.[0]?.image_url)
                return (
                  <Link
                    key={project.id}
                    href={`/project?slug=${project.slug}`}
                    className="group overflow-hidden rounded-2xl bg-sand ring-1 ring-line"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-sage">
                      {image ? (
                        <img
                          src={image}
                          alt={project.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted">No image</div>
                      )}
                    </div>
                    <div className="p-5">
                      <h3 className="font-heading text-lg text-ink group-hover:text-brand">{project.name}</h3>
                      {project.location && <p className="mt-1 text-sm text-muted">{project.location}</p>}
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="section">
        <div className="container-custom">
          <div className="overflow-hidden rounded-3xl bg-brand-dark px-6 py-14 text-center text-white md:px-16">
            <h2 className="font-heading text-3xl md:text-4xl">Ready to furnish your space?</h2>
            <p className="mx-auto mt-4 max-w-xl text-sage/80">
              Tell us about your home, hotel, restaurant, office or outdoor project and we will craft the perfect pieces.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <a
                href={buildWhatsAppUrl(WHATSAPP_NUMBER, `Hello ${BRAND.name}, I'd like a furniture quote.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp"
              >
                Chat on WhatsApp
              </a>
              <Link href="/contact" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-6 py-3 font-medium text-white hover:bg-white hover:text-brand-dark">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
