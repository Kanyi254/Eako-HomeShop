import Link from 'next/link'
import { Award, Ruler, Truck, HeartHandshake, ChevronRight } from 'lucide-react'
import { BRAND, ABOUT_IMAGE, COLLECTIONS, WHATSAPP_NUMBER } from '@/lib/constants'
import { buildWhatsAppUrl } from '@/lib/helpers'

export const metadata = {
  title: 'About Us',
  description: BRAND.longDescription
}

const VALUES = [
  { icon: Award, title: 'Premium quality', text: 'Durable, well-crafted pieces built to last.' },
  { icon: Ruler, title: 'Made to measure', text: 'Tailored solutions for home and hospitality spaces.' },
  { icon: Truck, title: 'Timely delivery', text: 'Reliable delivery and installation across Kenya.' },
  { icon: HeartHandshake, title: 'Professional service', text: 'From consultation to final fit-out and beyond.' }
]

const STATS = [
  { value: '500+', label: 'Spaces furnished' },
  { value: '10+', label: 'Years of craft' },
  { value: '100%', label: 'Made to measure' },
  { value: '50+', label: 'Happy partners' }
]

export default function AboutPage() {
  return (
    <div>
      <section className="bg-brand-dark text-white">
        <div className="container-custom py-16 text-center">
          <nav className="mb-4 flex items-center justify-center gap-1 text-sm text-sage/70">
            <Link href="/" className="hover:text-white">Home</Link>
            <ChevronRight size={14} />
            <span className="text-mint">About Us</span>
          </nav>
          <h1 className="font-heading text-3xl md:text-5xl">About {BRAND.name}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sage/80">{BRAND.tagline}</p>
        </div>
      </section>

      <section className="section">
        <div className="container-custom grid grid-cols-1 items-center gap-12 md:grid-cols-2">
          <div>
            <p className="eyebrow mb-3">Who we are</p>
            <h2 className="font-heading text-3xl text-ink">Furniture that makes living smarter</h2>
            <p className="mt-4 leading-relaxed text-muted">{BRAND.longDescription}</p>
            <p className="mt-4 leading-relaxed text-muted">
              Every project begins with understanding how you live and work. We handle everything from design
              and fabrication to delivery and installation, so your space comes together seamlessly.
            </p>
            <Link href="/category?slug=home" className="btn-primary mt-6">Explore Home Furniture</Link>
          </div>
          <div className="overflow-hidden rounded-2xl ring-1 ring-line">
            <img src={ABOUT_IMAGE} alt={`${BRAND.name} studio`} className="h-full w-full object-cover" />
          </div>
        </div>
      </section>

      <section className="bg-white py-16 md:py-24">
        <div className="container-custom grid grid-cols-2 gap-6 md:grid-cols-4">
          {STATS.map((stat) => (
            <div key={stat.label} className="rounded-2xl bg-sage p-6 text-center">
              <p className="font-heading text-4xl text-brand">{stat.value}</p>
              <p className="mt-1 text-sm text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container-custom">
          <h2 className="mb-10 text-center font-heading text-3xl text-ink">Why choose us</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-line bg-white p-6 text-center shadow-sm">
                <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-sage text-brand">
                  <Icon size={24} />
                </span>
                <h3 className="mt-4 font-heading text-lg text-ink">{title}</h3>
                <p className="mt-2 text-sm text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-custom">
          <h2 className="mb-8 text-center font-heading text-2xl text-ink">What we furnish</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {COLLECTIONS.map((c) => (
              <Link key={c.slug} href={`/category?slug=${c.slug}`} className="btn-outline py-2 text-sm">
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-custom pb-20">
        <div className="rounded-3xl bg-brand-dark px-6 py-14 text-center text-white md:px-16">
          <h2 className="font-heading text-3xl">Let&rsquo;s build your space</h2>
          <p className="mx-auto mt-3 max-w-xl text-sage/80">
            Talk to us about your next furniture project.
          </p>
          <a
            href={buildWhatsAppUrl(WHATSAPP_NUMBER, `Hello ${BRAND.name}, I'd like to discuss a project.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp mt-6"
          >
            Contact Us on WhatsApp
          </a>
        </div>
      </section>
    </div>
  )
}
