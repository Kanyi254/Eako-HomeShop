'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronRight, MapPin, Phone, Mail, MessageCircle } from 'lucide-react'
import { BRAND, WHATSAPP_NUMBER } from '@/lib/constants'
import { buildWhatsAppUrl } from '@/lib/helpers'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const text = `Hello ${BRAND.name}, my name is ${form.name}${
      form.email ? ` (${form.email})` : ''
    }. ${form.message}`
    window.open(buildWhatsAppUrl(WHATSAPP_NUMBER, text), '_blank', 'noopener')
  }

  const details = [
    { icon: MapPin, label: 'Address', value: BRAND.address },
    { icon: Phone, label: 'Phone', value: BRAND.phoneDisplay, href: `tel:${BRAND.phone}` },
    { icon: Mail, label: 'Email', value: BRAND.email, href: `mailto:${BRAND.email}` }
  ]

  return (
    <div>
      <section className="bg-brand-dark text-white">
        <div className="container-custom py-16 text-center">
          <nav className="mb-4 flex items-center justify-center gap-1 text-sm text-sage/70">
            <Link href="/" className="hover:text-white">Home</Link>
            <ChevronRight size={14} />
            <span className="text-mint">Contact</span>
          </nav>
          <h1 className="font-heading text-3xl md:text-4xl">Get in touch</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sage/80">
            Tell us about your project and we&rsquo;ll help you furnish your space beautifully.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container-custom grid grid-cols-1 gap-10 lg:grid-cols-2">
          {/* Details */}
          <div>
            <h2 className="mb-6 font-heading text-2xl text-ink">Contact details</h2>
            <div className="space-y-4">
              {details.map(({ icon: Icon, label, value, href }) => (
                <div key={label} className="flex items-start gap-4 rounded-2xl border border-line bg-white p-5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sage text-brand">
                    <Icon size={20} />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
                    {href ? (
                      <a href={href} className="mt-1 block font-medium text-ink hover:text-brand">{value}</a>
                    ) : (
                      <p className="mt-1 font-medium text-ink">{value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-line bg-sage p-5">
              <p className="font-medium text-ink">Prefer WhatsApp?</p>
              <p className="mt-1 text-sm text-muted">
                Chat with us directly for quick enquiries about our furniture and services.
              </p>
              <a
                href={buildWhatsAppUrl(WHATSAPP_NUMBER, `Hello ${BRAND.name}, I'd like to enquire.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp mt-4"
              >
                <MessageCircle size={18} /> Chat on WhatsApp
              </a>
            </div>
          </div>

          {/* Form */}
          <div className="rounded-2xl border border-line bg-white p-6 md:p-8">
            <h2 className="font-heading text-2xl text-ink">Send us a message</h2>
            <p className="mb-6 mt-1 text-sm text-muted">
              This opens WhatsApp with your message ready to send.
            </p>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Your name *</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-line bg-sand px-3 py-2 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Email</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-line bg-sand px-3 py-2 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-ink">Message *</label>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  required
                  rows="5"
                  className="w-full rounded-lg border border-line bg-sand px-3 py-2 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>
              <button type="submit" className="btn-primary w-full">Send via WhatsApp</button>
            </form>
          </div>
        </div>
      </section>
    </div>
  )
}
