'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import { adminApi, flattenCategoryTree } from '@/lib/admin'
import { resolveMediaUrl } from '@/lib/api'
import ProductForm from '@/components/admin/ProductForm'
import {
  PageHeader,
  Button,
  Input,
  Select,
  Spinner,
  Banner,
  Badge,
  EmptyState
} from '@/components/admin/ui'

const PER_PAGE = 20

export default function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState({ current_page: 1, pages: 1, total: 0 })
  const [categories, setCategories] = useState([])
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminApi.getProducts({
        page,
        per_page: PER_PAGE,
        search: search || undefined,
        status: status || undefined
      })
      setProducts(res?.data?.products || [])
      setPagination(res?.data?.pagination || { current_page: 1, pages: 1, total: 0 })
    } catch (err) {
      setError(err?.message || 'Could not load products.')
    } finally {
      setLoading(false)
    }
  }, [page, search, status])

  useEffect(() => {
    adminApi
      .getCategories()
      .then((res) => setCategories(flattenCategoryTree(res?.data || [])))
      .catch(() => {})
  }, [])

  useEffect(() => {
    loadProducts()
  }, [loadProducts])

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (product) => {
    setEditing(product)
    setFormOpen(true)
  }

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return
    try {
      await adminApi.deleteProduct(product.id)
      loadProducts()
    } catch (err) {
      setError(err?.message || 'Could not delete the product.')
    }
  }

  return (
    <div>
      <PageHeader
        title="Products"
        description="Manage your catalog, pricing and imagery."
        actions={
          <Button onClick={openCreate}>
            <Plus size={16} /> New product
          </Button>
        }
      />

      {error && <Banner onClose={() => setError('')}>{error}</Banner>}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <Input
            className="pl-9"
            placeholder="Search by name or SKU…"
            value={search}
            onChange={(e) => {
              setPage(1)
              setSearch(e.target.value)
            }}
          />
        </div>
        <Select
          className="w-40"
          value={status}
          onChange={(e) => {
            setPage(1)
            setStatus(e.target.value)
          }}
        >
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </Select>
        <span className="text-sm text-muted">{pagination.total} total</span>
      </div>

      {loading ? (
        <Spinner label="Loading products…" />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products yet"
          description="Create your first product to get started."
          action={
            <Button onClick={openCreate}>
              <Plus size={16} /> New product
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-line bg-sage text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((product) => {
                const image = product.images?.[0]?.image_url
                return (
                  <tr key={product.id} className="hover:bg-sand">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-sage">
                          {image && (
                            <img src={resolveMediaUrl(image)} alt="" className="h-full w-full object-cover" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-ink">{product.name}</p>
                          <p className="text-xs text-muted">{product.sku || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">{product.category_name || '—'}</td>
                    <td className="px-4 py-3 text-muted">
                      {product.is_price_on_request
                        ? 'On request'
                        : product.price_display ||
                          (product.price != null ? `KES ${Number(product.price).toLocaleString()}` : '—')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <Badge tone={product.is_published ? 'success' : 'warning'}>
                          {product.is_published ? 'Published' : 'Draft'}
                        </Badge>
                        {product.is_featured && <Badge>Featured</Badge>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          className="rounded-lg p-2 text-muted hover:bg-sage hover:text-brand"
                          aria-label="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600"
                          aria-label="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {pagination.pages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <Button variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="text-sm text-muted">
            Page {pagination.current_page} of {pagination.pages}
          </span>
          <Button variant="secondary" disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      )}

      <ProductForm
        open={formOpen}
        initial={editing}
        categories={categories}
        onClose={() => setFormOpen(false)}
        onSaved={loadProducts}
      />

    </div>
  )
}
