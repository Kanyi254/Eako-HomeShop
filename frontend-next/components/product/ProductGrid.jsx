import ProductCard from './ProductCard'

const COLUMN_CLASSES = {
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
}

export default function ProductGrid({ products, columns = 4, emptyMessage = 'No products found.' }) {
  if (!products || products.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-white py-14 text-center text-muted">
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className={`grid gap-6 ${COLUMN_CLASSES[columns] || COLUMN_CLASSES[4]}`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
