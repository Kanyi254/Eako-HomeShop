import { Quote, Star } from 'lucide-react'
import SectionHeading from '@/components/ui/SectionHeading'

// Static social proof for the homepage. Kept as a plain presentational
// component so it adds no runtime cost to the client bundle.
const TESTIMONIALS = [
  {
    quote:
      'Eako furnished our entire three-bedroom apartment. The craftsmanship is superb and every piece fits our space perfectly.',
    name: 'Wanjiru M.',
    role: 'Homeowner, Kilimani'
  },
  {
    quote:
      'They handled our restaurant fit-out end to end — tables, chairs and bar stools delivered on time and beautifully finished.',
    name: 'Brian Otieno',
    role: 'Restaurant Owner, Westlands'
  },
  {
    quote:
      'Professional from the first sketch to installation. Our boardroom now looks world-class and the team was a pleasure to work with.',
    name: 'Aisha Khan',
    role: 'Office Manager, Upper Hill'
  }
]

export default function Testimonials() {
  return (
    <section className="section bg-white">
      <div className="container-custom">
        <SectionHeading
          eyebrow="Testimonials"
          title="Loved by homes and businesses"
          description="From family living rooms to hotel lobbies, customers trust Eako Homes to deliver furniture that lasts."
        />

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure
              key={t.name}
              className="flex h-full flex-col rounded-2xl border border-line bg-sand p-6 shadow-sm"
            >
              <Quote className="text-brand/40" size={28} aria-hidden="true" />
              <div className="mt-3 flex gap-0.5 text-amber-500" aria-label="Rated 5 out of 5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={16} fill="currentColor" strokeWidth={0} />
                ))}
              </div>
              <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-ink">“{t.quote}”</blockquote>
              <figcaption className="mt-5 border-t border-line pt-4">
                <p className="font-medium text-ink">{t.name}</p>
                <p className="text-sm text-muted">{t.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
