'use client'

import Link from 'next/link'
import { useCategories } from '@/lib/hooks'
import { COLLECTIONS, CATEGORY_IMAGE_FALLBACKS } from '@/lib/constants'
import { resolveMediaUrl } from '@/lib/api'

// Collection tiles for the home page. Reads the live categories from the API so
// admin-uploaded category images appear immediately, and falls back to the
// curated constants (by slug) when the API is unavailable or a category has no
// image yet. Each tile links to the matching /category?slug route.
const collectionBySlug = (slug) => COLLECTIONS.find((c) => c.slug === slug)

export default function CollectionGrid() {
  const { data } = useCategories()
  const categories = data?.data

  const items =
    categories && categories.length > 0
      ? categories.map((category) => {
          const fallback = collectionBySlug(category.slug)
          return {
            slug: category.slug,
            name: category.name,
            blurb: category.description || fallback?.blurb || '',
            image:
              resolveMediaUrl(category.image_url) ||
              CATEGORY_IMAGE_FALLBACKS[category.slug] ||
              fallback?.image ||
              CATEGORY_IMAGE_FALLBACKS.default
          }
        })
      : COLLECTIONS.map((item) => ({ ...item }))

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, index) => (
        <Link
          key={item.slug}
          href={`/category?slug=${item.slug}`}
          className={`group relative overflow-hidden rounded-2xl shadow-sm ring-1 ring-line ${
            index === 0 ? 'sm:col-span-2 lg:col-span-2' : ''
          }`}
        >
          <div className={`w-full overflow-hidden bg-sage ${index === 0 ? 'aspect-[16/10]' : 'aspect-[4/3]'}`}>
            <img
              src={item.image}
              alt={item.name}
              loading="lazy"
              decoding="async"
              sizes={index === 0 ? '(min-width: 1024px) 66vw, 100vw' : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <h3 className="text-xl font-semibold">{item.name}</h3>
            {item.blurb && <p className="mt-1 text-sm text-white/80">{item.blurb}</p>}
          </div>
        </Link>
      ))}
    </div>
  )
}
