import Link from 'next/link'
import { ArrowRight, MessageCircle } from 'lucide-react'
import { BRAND, HERO_IMAGE, WHATSAPP_NUMBER } from '@/lib/constants'
import { buildWhatsAppUrl } from '@/lib/helpers'

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      {/* Background image */}
      <img
        src={HERO_IMAGE}
        alt="Warm, styled living room furnished by Eako Homes"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/90 via-brand-dark/70 to-brand-dark/20" />

      <div className="container-custom relative z-10 flex min-h-[75vh] items-center py-24">
        <div className="max-w-2xl text-white">
          <p className="mb-4 inline-block rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium tracking-wide text-mint backdrop-blur">
            {BRAND.tagline}
          </p>
          <h1 className="text-4xl font-semibold leading-tight md:text-6xl">
            Furniture that makes living smarter
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/85">
            {BRAND.shortDescription} Beautifully made to order for the way you live, work and entertain.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/category?slug=home" className="btn-primary bg-white text-brand-dark hover:bg-mint hover:text-brand-dark">
              Explore Home Furniture <ArrowRight size={18} />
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
            Home &middot; Hotel &middot; Restaurant &middot; Office &middot; Outdoor
          </p>
        </div>
      </div>
    </section>
  )
}
