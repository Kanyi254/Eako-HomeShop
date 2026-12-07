'use client'

import Link from 'next/link'
import { ArrowRight, MessageCircle } from 'lucide-react'
import { useHero } from '@/lib/hooks'
import { BRAND, HERO_IMAGE, WHATSAPP_NUMBER } from '@/lib/constants'
import { buildWhatsAppUrl } from '@/lib/helpers'
import { resolveMediaUrl } from '@/lib/api'

const DEFAULT_TITLE = 'Furniture that makes living smarter'
const DEFAULT_SUBTITLE = `${BRAND.shortDescription} Beautifully made to order for the way you live, work and entertain.`

export default function Hero() {
  // Render the first active, admin-managed hero slide. Falls back to the
  // curated defaults so the homepage always looks complete.
  const { data } = useHero()
  const slides = data?.data || []
  const slide = slides[0]

  const image = resolveMediaUrl(slide?.image_url) || HERO_IMAGE
  const title = slide?.title || DEFAULT_TITLE
  const subtitle = slide?.subtitle || DEFAULT_SUBTITLE
  const ctaText = slide?.cta_text || 'Explore Home Furniture'
  const ctaLink = slide?.cta_link || '/category?slug=home'

  return (
    <section className="relative isolate overflow-hidden">
      {/* Background image */}
      <img
        src={image}
        alt={slide?.title || 'Warm, styled living room furnished by Eako Homes'}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/90 via-brand-dark/70 to-brand-dark/20" />

      <div className="container-custom relative z-10 flex min-h-[75vh] items-center py-24">
        <div className="max-w-2xl text-white">
          <p className="mb-4 inline-block rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium tracking-wide text-mint backdrop-blur">
            {BRAND.tagline}
          </p>
          <h1 className="text-4xl font-semibold leading-tight md:text-6xl">{title}</h1>
          <p className="mt-5 max-w-xl text-lg text-white/85">{subtitle}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={ctaLink}
              className="btn-primary bg-white text-brand-dark hover:bg-mint hover:text-brand-dark"
            >
              {ctaText} <ArrowRight size={18} />
            </Link>
            <a
              href={buildWhatsAppUrl(
                WHATSAPP_NUMBER,
                `Hello ${BRAND.name}, I'd like to discuss a furniture project.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-whatsapp"
            >
              <MessageCircle size={18} /> Chat on WhatsApp
            </a>
          </div>

          <p className="mt-6 text-sm text-white/70">
            Home &middot; Restaurant &middot; Office &middot; Outdoor
          </p>
        </div>
      </div>
    </section>
  )
}
