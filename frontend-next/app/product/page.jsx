'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ChevronRight, MessageCircle, Phone } from 'lucide-react'
import { useProduct, useRelatedProducts } from '@/lib/hooks'
import { resolveMediaUrl } from '@/lib/api'
import ProductGrid from '@/components/product/ProductGrid'
import { BRAND, WHATSAPP_NUMBER } from '@/lib/constants'
import {
  formatPrice,
  buildWhatsAppUrl,
  generateWhatsAppMessage,
  getAvailabilityLabel,
  getAvailabilityColor
} from '@/lib/helpers'

function ProductContent() {
  const searchParams = useSearchParams()
  const slug = searchParams.get('slug')

  const { data: productData, isLoading, isError } = useProduct(slug)
  const { data: relatedData } = useRelatedProducts(slug)
  const [activeImage, setActiveImage] = useState(0)

  const product = productData?.data
  const related = relatedData?.data || []

  if (!slug) {
    return (
      <div className="container-custom py-24 text-center">
        <h1 className="font-heading text-3xl text-ink">Product not specified</h1>
        <p className="mt-3 text-muted">Please choose a product to view its details.</p>
        <Link href="/category" className="btn-primary mt-6">Browse collections</Link>
      </div>
    )
  }

  if (isLoading) {
    return <div className="container-custom py-24 text-center text-muted">Loading…</div>
  }

  if (isError || !product) {
    return (
      <div className="container-custom py-24 text-center">
        <h1 className="font-heading text-3xl text-ink">Product not found</h1>
        <p className="mt-3 text-muted">This product may have been removed.</p>
        <Link href="/category" className="btn-primary mt-6">Browse collections</Link>
      </div>
    )
  }

  const images = product.images || []
  const primaryImage = images[activeImage] || images[0]
  const whatsappHref = buildWhatsAppUrl(WHATSAPP_NUMBER, generateWhatsAppMessage('product', product))
  const priceOnRequest = product.is_price_on_request || product.price == null

  return (
    <div>
      <div className="container-custom py-10">
        <nav className="mb-8 flex items-center gap-1 text-sm text-muted">
          <Link href="/" className="hover:text-brand">Home</Link>
          <ChevronRight size={14} />
          <span className="text-ink">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          {/* Gallery */}
          <div>
            <div className="aspect-square overflow-hidden rounded-2xl border border-line bg-sage">
              {primaryImage ? (
                <img
                  src={resolveMediaUrl(primaryImage.image_url)}
                  alt={primaryImage.alt_text || product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted">No image</div>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {images.map((img, i) => (
                  <button
                    key={img.id || i}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={`aspect-square overflow-hidden rounded-lg border ${
                      i === activeImage ? 'border-brand ring-2 ring-brand/30' : 'border-line hover:border-brand'
                    }`}
                  >
                    <img src={resolveMediaUrl(img.image_url)} alt={img.alt_text || product.name} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            {product.category_name && <p className="eyebrow mb-1">{product.category_name}</p>}
            <h1 className="font-heading text-3xl text-ink">{product.name}</h1>
            {product.sku && <p className="mt-1 text-sm text-muted">SKU: {product.sku}</p>}

            <div className="mt-4">
              {priceOnRequest ? (
                <p className="text-2xl font-semibold text-brand">Price on request</p>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-semibold text-ink">
                    {formatPrice(product.sale_price || product.price)}
                  </span>
                  {product.sale_price && (
                    <span className="text-lg text-muted line-through">{formatPrice(product.price)}</span>
                  )}
                </div>
              )}
            </div>

            {product.availability && (
              <p className={`mt-2 text-sm font-medium ${getAvailabilityColor(product.availability)}`}>
                {getAvailabilityLabel(product.availability)}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
                <MessageCircle size={18} /> Ask on WhatsApp
              </a>
              <a href={`tel:${BRAND.phone}`} className="btn-outline">
                <Phone size={18} /> Call Us
              </a>
            </div>

            {product.features && (
              <div className="mt-8">
                <h2 className="mb-2 font-heading text-lg text-ink">Key features</h2>
                <p className="whitespace-pre-line text-muted">{product.features}</p>
              </div>
            )}
            {product.description && (
              <div className="mt-6">
                <h2 className="mb-2 font-heading text-lg text-ink">Description</h2>
                <p className="whitespace-pre-line text-muted">{product.description}</p>
              </div>
            )}

            {(product.material || product.dimensions || product.colour) && (
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {product.material && (
                  <div className="rounded-xl bg-sage p-4">
                    <p className="text-xs uppercase tracking-wide text-muted">Material</p>
                    <p className="mt-1 font-medium text-ink">{product.material}</p>
                  </div>
                )}
                {product.dimensions && (
                  <div className="rounded-xl bg-sage p-4">
                    <p className="text-xs uppercase tracking-wide text-muted">Dimensions</p>
                    <p className="mt-1 font-medium text-ink">{product.dimensions}</p>
                  </div>
                )}
                {product.colour && (
                  <div className="rounded-xl bg-sage p-4">
                    <p className="text-xs uppercase tracking-wide text-muted">Colour</p>
                    <p className="mt-1 font-medium text-ink">{product.colour}</p>
                  </div>
                )}
              </div>
            )}

            {product.specifications && product.specifications.length > 0 && (
              <div className="mt-8">
                <h2 className="mb-3 font-heading text-lg text-ink">Specifications</h2>
                <div className="divide-y divide-line rounded-xl border border-line">
                  {product.specifications.map((spec, i) => (
                    <div key={i} className="flex justify-between px-4 py-3 text-sm">
                      <span className="text-muted">{spec.key}</span>
                      <span className="font-medium text-ink">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="bg-white py-14">
          <div className="container-custom">
            <h2 className="mb-8 font-heading text-2xl text-ink">You may also like</h2>
            <ProductGrid products={related.slice(0, 4)} columns={4} />
          </div>
        </section>
      )}
    </div>
  )
}

export default function ProductPage() {
  return (
    <Suspense fallback={<div className="container-custom py-24 text-center text-muted">Loading…</div>}>
      <ProductContent />
    </Suspense>
  )
}
