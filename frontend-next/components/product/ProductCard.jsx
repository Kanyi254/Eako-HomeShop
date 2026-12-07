import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { resolveMediaUrl } from '@/lib/api'
import { formatPrice, buildWhatsAppUrl, generateWhatsAppMessage } from '@/lib/helpers'
import { CATEGORY_IMAGE_FALLBACKS, WHATSAPP_NUMBER } from '@/lib/constants'

export default function ProductCard({ product }) {
  const primary =
    product.images?.find((img) => img.is_primary) || product.images?.[0]
  const image =
    resolveMediaUrl(primary?.image_url) || CATEGORY_IMAGE_FALLBACKS.default

  const hasPrice = !product.is_price_on_request && product.price != null

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-line">
      <Link href={`/product?slug=${product.slug}`} className="block overflow-hidden">
        <div className="aspect-square overflow-hidden bg-sage">
          <img
            src={image}
            alt={primary?.alt_text || product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <Link href={`/product?slug=${product.slug}`}>
          <h3 className="line-clamp-2 font-medium text-ink transition hover:text-brand">
            {product.name}
          </h3>
        </Link>
        {product.category_name && (
          <p className="mt-1 text-sm text-muted">{product.category_name}</p>
        )}

        <div className="mt-2">
          {product.is_price_on_request || !hasPrice ? (
            <p className="text-sm font-medium text-brand">Price on request</p>
          ) : product.sale_price ? (
            <p className="flex items-center gap-2">
              <span className="font-semibold text-brand">{formatPrice(product.sale_price)}</span>
              <span className="text-sm text-muted line-through">{formatPrice(product.price)}</span>
            </p>
          ) : (
            <p className="font-semibold text-ink">{formatPrice(product.price)}</p>
          )}
        </div>

        <div className="mt-4 flex gap-2">
          <Link
            href={`/product?slug=${product.slug}`}
            className="flex-1 rounded-full bg-brand px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-brand-dark"
          >
            View
          </Link>
          <a
            href={buildWhatsAppUrl(WHATSAPP_NUMBER, generateWhatsAppMessage('product', product))}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-1 rounded-full bg-[#25D366] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
          >
            <MessageCircle size={15} /> Ask
          </a>
        </div>
      </div>
    </div>
  )
}
