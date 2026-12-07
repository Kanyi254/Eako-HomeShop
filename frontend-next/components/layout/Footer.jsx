import Link from 'next/link'
import { MapPin, Phone, Mail, MessageCircle } from 'lucide-react'
import { BRAND, COLLECTIONS, WHATSAPP_NUMBER } from '@/lib/constants'
import { buildWhatsAppUrl } from '@/lib/helpers'

export default function Footer() {
  return (
    <footer className="mt-20 bg-brand-dark text-sage">
      <div className="container-custom grid grid-cols-1 gap-10 py-14 md:grid-cols-4">
        {/* Brand */}
        <div>
          <div className="mb-4 inline-flex rounded-xl bg-white px-3 py-2">
            <img
              src="/eako-trimmed.png"
              alt={`${BRAND.name} logo`}
              width={214}
              height={135}
              className="h-12 w-auto"
            />
          </div>
          <p className="text-sm leading-relaxed text-sage/80">{BRAND.longDescription}</p>
        </div>

        {/* Collections */}
        <div>
          <h4 className="mb-4 font-heading text-lg text-white">Collections</h4>
          <ul className="space-y-2 text-sm text-sage/80">
            {COLLECTIONS.map((item) => (
              <li key={item.slug}>
                <Link href={`/category?slug=${item.slug}`} className="hover:text-white">
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Company */}
        <div>
          <h4 className="mb-4 font-heading text-lg text-white">Company</h4>
          <ul className="space-y-2 text-sm text-sage/80">
            <li>
              <Link href="/projects" className="hover:text-white">
                Projects
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="mb-4 font-heading text-lg text-white">Get in touch</h4>
          <ul className="space-y-3 text-sm text-sage/80">
            <li className="flex items-start gap-2">
              <Phone size={16} className="mt-0.5 shrink-0" />
              <a href={`tel:${BRAND.phone}`} className="hover:text-white">
                {BRAND.phoneDisplay}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <Mail size={16} className="mt-0.5 shrink-0" />
              <a href={`mailto:${BRAND.email}`} className="hover:text-white">
                {BRAND.email}
              </a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin size={16} className="mt-0.5 shrink-0" />
              <span>{BRAND.address}</span>
            </li>
            <li>
              <a
                href={buildWhatsAppUrl(
                  WHATSAPP_NUMBER,
                  `Hello ${BRAND.name}, I'd like to enquire about your furniture.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 font-medium text-white hover:opacity-90"
              >
                <MessageCircle size={16} /> WhatsApp
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-custom flex flex-col items-center justify-between gap-3 py-6 text-xs text-sage/70 md:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {BRAND.legalName}. All rights reserved.
          </p>
          <p>{BRAND.tagline}</p>
        </div>
      </div>
    </footer>
  )
}
