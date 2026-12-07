'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { ChevronRight } from 'lucide-react'
import { useCategory } from '@/lib/hooks'
import { getProducts } from '@/lib/api'
import CategoryCard from '@/components/category/CategoryCard'
import ProductGrid from '@/components/product/ProductGrid'
import SectionHeading from '@/components/ui/SectionHeading'
import CollectionGrid from '@/components/ui/CollectionGrid'
import { BRAND, WHATSAPP_NUMBER } from '@/lib/constants'
import { buildWhatsAppUrl } from '@/lib/helpers'

function CategoryContent() {
  const searchParams = useSearchParams()
  const slug = searchParams.get('slug')

  const { data: categoryData, isLoading, isError } = useCategory(slug)
  const category = categoryData?.data

  const { data: productsData } = useQuery({
    queryKey: ['category-products', category?.id],
    queryFn: () => getProducts({ category_id: category.id, per_page: 200 }),
    enabled: Boolean(category?.id)
  })
  const products = productsData?.data?.products || []
  const subcategories = (category?.children || []).filter((c) => c.is_active !== false)

  // No slug -> show the full collection directory.
  if (!slug) {
    return (
      <div className="container-custom py-14">
        <SectionHeading
          align="left"
          eyebrow="Collections"
          title="Browse all furniture collections"
          description="Home furniture is our speciality, alongside hotel, restaurant, office and outdoor ranges."
        />
        <div className="mt-10">
          <CollectionGrid />
        </div>
      </div>
    )
  }

  if (isLoading) {
    return <div className="container-custom py-24 text-center text-muted">Loading…</div>
  }

  if (isError || !category) {
    return (
      <div className="container-custom py-24 text-center">
        <h1 className="font-heading text-3xl text-ink">Collection not found</h1>
        <p className="mt-3 text-muted">The collection you are looking for does not exist.</p>
        <Link href="/category" className="btn-primary mt-6">
          Browse collections
        </Link>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <section className="border-b border-line bg-white">
        <div className="container-custom py-12">
          <nav className="mb-3 flex items-center gap-1 text-sm text-muted">
            <Link href="/" className="hover:text-brand">Home</Link>
            <ChevronRight size={14} />
            <span className="text-ink">{category.name}</span>
          </nav>
          <h1 className="font-heading text-3xl text-ink md:text-4xl">{category.name}</h1>
          {category.description && (
            <p className="mt-3 max-w-2xl text-muted">{category.description}</p>
          )}
        </div>
      </section>

      {/* Subcategories */}
      {subcategories.length > 0 && (
        <section className="container-custom py-12">
          <h2 className="mb-6 font-heading text-2xl text-ink">Browse by type</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {subcategories.map((sub) => (
              <CategoryCard key={sub.id} category={sub} />
            ))}
          </div>
        </section>
      )}

      {/* Products */}
      <section className="container-custom py-12">
        <h2 className="mb-6 font-heading text-2xl text-ink">Products</h2>
        <ProductGrid
          products={products}
          columns={3}
          emptyMessage="No products in this collection yet. Tell us what you need and we will make it to order."
        />
        <div className="mt-10 rounded-2xl bg-sage p-6 text-center">
          <p className="text-ink">Can&rsquo;t find what you&rsquo;re looking for?</p>
          <a
            href={buildWhatsAppUrl(
              WHATSAPP_NUMBER,
              `Hello ${BRAND.name}, I'm looking for ${category.name}. Can you help?`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp mt-4"
          >
            Ask about {category.name}
          </a>
        </div>
      </section>
    </div>
  )
}

export default function CategoryPage() {
  return (
    <Suspense fallback={<div className="container-custom py-24 text-center text-muted">Loading…</div>}>
      <CategoryContent />
    </Suspense>
  )
}
