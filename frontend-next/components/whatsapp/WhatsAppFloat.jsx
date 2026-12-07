import { MessageCircle } from 'lucide-react'
import { BRAND, WHATSAPP_NUMBER } from '@/lib/constants'
import { buildWhatsAppUrl } from '@/lib/helpers'

export default function WhatsAppFloat() {
  const href = buildWhatsAppUrl(
    WHATSAPP_NUMBER,
    `Hello ${BRAND.name}, I'd like to enquire about your furniture.`
  )

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"
    >
      <MessageCircle size={26} />
    </a>
  )
}
