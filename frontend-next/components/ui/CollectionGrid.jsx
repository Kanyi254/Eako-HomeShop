import Link from 'next/link'
import { COLLECTIONS } from '@/lib/constants'

// Static, always-available collection tiles for the home page. Each tile links
// to the matching /category?slug route and uses curated WebP imagery.
export default function CollectionGrid() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {COLLECTIONS.map((item, index) => (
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
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <h3 className="text-xl font-semibold">{item.name}</h3>
            <p className="mt-1 text-sm text-white/80">{item.blurb}</p>
          </div>
        </Link>
      ))}
    </div>
  )
}
