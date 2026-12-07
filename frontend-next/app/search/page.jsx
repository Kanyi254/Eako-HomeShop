'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useProducts } from '@/lib/hooks'
import ProductGrid from '@/components/product/ProductGrid'

function SearchContent() {
  const searchParams = useSearchParams()
  const q = (searchParams.get('q') || '').trim()

  const { data, isLoading } = useProducts(
    { search: q, per_page: 48 },
    { enabled: q.length > 0 }
  )
  const products = data?.data?.products || []

  return (
    <div className="container-custom py-12">
      <div className="mb-8">
        <p className="eyebrow mb-2">Search</p>
        <h1 className="font-heading text-3xl text-ink">
          {q ? `Results for “${q}”` : 'Search our furniture'}
        </h1>
        <p className="mt-2 text-muted">
          {q
            ? isLoading
              ? 'Searching…'
              : `${products.length} result${products.length === 1 ? '' : 's'} found.`
            : 'Use the search box in the header to find products.'}
        </p>
      </div>

      {q && <ProductGrid products={products} columns={4} emptyMessage="No products matched your search. Try a different term or browse our collections." />}

      <div className="mt-10 text-center">
        <Link href="/category" className="btn-outline">Browse all collections</Link>
      </div>
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="container-custom py-24 text-center text-muted">Loading…</div>}>
      <SearchContent />
    </Suspense>
  )
}
