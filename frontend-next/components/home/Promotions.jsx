'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import SectionHeading from '@/components/ui/SectionHeading'
import { usePromotions } from '@/lib/hooks'
import { resolveMediaUrl } from '@/lib/api'

// Renders active, currently-running promotions managed from the admin panel.
// Hidden entirely when there are none so the homepage keeps its rhythm.
export default function Promotions() {
  const { data } = usePromotions()
  const promotions = data?.data || []

  if (promotions.length === 0) return null

  return (
    <section className="section">
      <div className="container-custom">
        <SectionHeading
          align="left"
          eyebrow="Offers"
          title="Current promotions"
          description="Limited-time offers on selected furniture — while stocks last."
        />

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {promotions.map((promo) => {
            const image = resolveMediaUrl(promo.image_url)
            const ctaText = promo.cta_text || 'Shop the offer'
            const ctaLink = promo.cta_link || '/category?slug=home'
            return (
              <div
                key={promo.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm"
              >
                <Link href={ctaLink} className="relative block aspect-[16/10] overflow-hidden bg-sage">
                  {image ? (
                    <img
                      src={image}
                      alt={promo.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted">No image</div>
                  )}
                  {promo.discount_text && (
                    <span className="absolute left-4 top-4 rounded-full bg-brand px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white shadow">
                      {promo.discount_text}
                    </span>
                  )}
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-heading text-lg text-ink">{promo.title}</h3>
                  {promo.description && (
                    <p className="mt-2 flex-1 text-sm text-muted">{promo.description}</p>
                  )}
                  <Link
                    href={ctaLink}
                    className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline"
                  >
                    {ctaText} <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
