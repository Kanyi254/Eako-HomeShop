'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { adminApi, flattenCategoryTree } from '@/lib/admin'
import { resolveMediaUrl } from '@/lib/api'
import CategoryForm from '@/components/admin/CategoryForm'
import { PageHeader, Button, Spinner, Banner, Badge, EmptyState } from '@/components/admin/ui'

export default function AdminCategoriesPage() {
  const [tree, setTree] = useState([])
  const [flat, setFlat] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminApi.getCategories()
      const data = res?.data || []
      setTree(data)
      setFlat(flattenCategoryTree(data))
    } catch (err) {
      setError(err?.message || 'Could not load categories.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (category) => {
    setEditing(category)
    setFormOpen(true)
  }

  const handleDelete = async (category) => {
    if (!window.confirm(`Delete "${category.name}"? Products in it may be affected.`)) return
    try {
      await adminApi.deleteCategory(category.id)
      load()
    } catch (err) {
      setError(err?.message || 'Could not delete the category.')
    }
  }

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Organise your catalog into a hierarchy."
        actions={
          <Button onClick={openCreate}>
            <Plus size={16} /> New category
          </Button>
        }
      />

      {error && <Banner onClose={() => setError('')}>{error}</Banner>}

      {loading ? (
        <Spinner label="Loading categories…" />
      ) : flat.length === 0 ? (
        <EmptyState
          title="No categories yet"
          description="Add a category to start organising products."
          action={
            <Button onClick={openCreate}>
              <Plus size={16} /> New category
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-line bg-sage text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {flat.map((category) => (
                <tr key={category.id} className="hover:bg-sand">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3" style={{ paddingLeft: category.depth * 20 }}>
                      <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-sage">
                        {category.image_url && (
                          <img
                            src={resolveMediaUrl(category.image_url)}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <span className="font-medium text-ink">{category.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted">{category.display_order}</td>
                  <td className="px-4 py-3">
                    <Badge tone={category.is_active ? 'success' : 'warning'}>
                      {category.is_active ? 'Active' : 'Hidden'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(category)}
                        className="rounded-lg p-2 text-muted hover:bg-sage hover:text-brand"
                        aria-label="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(category)}
                        className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <CategoryForm
        open={formOpen}
        initial={editing}
        categories={flat}
        onClose={() => setFormOpen(false)}
        onSaved={load}
      />
    </div>
  )
}
