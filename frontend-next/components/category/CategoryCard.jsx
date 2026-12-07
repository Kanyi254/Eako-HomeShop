import Link from 'next/link'
import { CATEGORY_IMAGE_FALLBACKS } from '@/lib/constants'
import { resolveMediaUrl } from '@/lib/api'

export default function CategoryCard({ category }) {
  const slug = category?.slug
  const image =
    resolveMediaUrl(category?.image_url) ||
    CATEGORY_IMAGE_FALLBACKS[slug] ||
    CATEGORY_IMAGE_FALLBACKS.default

  return (
    <Link
      href={`/category?slug=${slug}`}
      className="group relative block overflow-hidden rounded-2xl shadow-sm ring-1 ring-line"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-sage">
        <img
          src={image}
          alt={category?.name || 'Furniture collection'}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <h3 className="text-xl font-semibold">{category?.name}</h3>
        {category?.description && (
          <p className="mt-1 line-clamp-2 text-sm text-white/80">{category.description}</p>
        )}
      </div>
    </Link>
  )
}
