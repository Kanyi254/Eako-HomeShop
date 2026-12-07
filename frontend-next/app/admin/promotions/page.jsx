'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { adminApi } from '@/lib/admin'
import { resolveMediaUrl } from '@/lib/api'
import PromotionForm from '@/components/admin/PromotionForm'
import { PageHeader, Button, Spinner, Banner, Badge, EmptyState } from '@/components/admin/ui'

const formatWindow = (promo) => {
  const fmt = (value) => (value ? new Date(value).toLocaleDateString() : null)
  const start = fmt(promo.start_date)
  const end = fmt(promo.end_date)
  if (!start && !end) return 'Always on'
  return `${start || 'Now'} → ${end || 'Ongoing'}`
}

export default function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminApi.getPromotions()
      setPromotions(res?.data || [])
    } catch (err) {
      setError(err?.message || 'Could not load promotions.')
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

  const openEdit = (promotion) => {
    setEditing(promotion)
    setFormOpen(true)
  }

  const handleDelete = async (promotion) => {
    if (!window.confirm(`Delete the promotion "${promotion.title}"? This cannot be undone.`)) return
    try {
      await adminApi.deletePromotion(promotion.id)
      load()
    } catch (err) {
      setError(err?.message || 'Could not delete the promotion.')
    }
  }

  return (
    <div>
      <PageHeader
        title="Promotions"
        description="Seasonal offers and sales featured on the homepage (e.g. Christmas 30% off beds)."
        actions={
          <Button onClick={openCreate}>
            <Plus size={16} /> New promotion
          </Button>
        }
      />

      {error && <Banner onClose={() => setError('')}>{error}</Banner>}

      <p className="mb-4 rounded-xl border border-line bg-white px-4 py-3 text-xs text-muted">
        Promotions only appear on the site while they are active and within their date window.
        Leave the dates empty for an always-on offer.
      </p>

      {loading ? (
        <Spinner label="Loading promotions…" />
      ) : promotions.length === 0 ? (
        <EmptyState
          title="No promotions yet"
          description="Create an offer to feature it on the homepage."
          action={
            <Button onClick={openCreate}>
              <Plus size={16} /> New promotion
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {promotions.map((promotion) => (
            <div key={promotion.id} className="overflow-hidden rounded-2xl border border-line bg-white">
              <div className="relative h-40 bg-sage">
                {promotion.image_url ? (
                  <img
                    src={resolveMediaUrl(promotion.image_url)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-muted">
                    No image
                  </div>
                )}
                <span className="absolute left-3 top-3 flex gap-2">
                  <Badge tone={promotion.is_active ? 'success' : 'warning'}>
                    {promotion.is_active ? 'Active' : 'Hidden'}
                  </Badge>
                  {promotion.discount_text && <Badge tone="neutral">{promotion.discount_text}</Badge>}
                </span>
              </div>
              <div className="p-4">
                <p className="font-medium text-ink">{promotion.title || 'Untitled'}</p>
                {promotion.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{promotion.description}</p>
                )}
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-muted">{formatWindow(promotion)}</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(promotion)}
                      className="rounded-lg p-2 text-muted hover:bg-sage hover:text-brand"
                      aria-label="Edit"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(promotion)}
                      className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-red-600"
                      aria-label="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <PromotionForm
        open={formOpen}
        initial={editing}
        onClose={() => setFormOpen(false)}
        onSaved={load}
      />
    </div>
  )
}
