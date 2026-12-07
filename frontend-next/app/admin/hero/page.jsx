'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { adminApi } from '@/lib/admin'
import { resolveMediaUrl } from '@/lib/api'
import HeroForm from '@/components/admin/HeroForm'
import { PageHeader, Button, Spinner, Banner, Badge, EmptyState } from '@/components/admin/ui'

export default function AdminHeroPage() {
  const [slides, setSlides] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminApi.getHero()
      setSlides(res?.data || [])
    } catch (err) {
      setError(err?.message || 'Could not load hero slides.')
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

  const openEdit = (slide) => {
    setEditing(slide)
    setFormOpen(true)
  }

  const handleDelete = async (slide) => {
    if (!window.confirm(`Delete the slide "${slide.title}"? This cannot be undone.`)) return
    try {
      await adminApi.deleteHero(slide.id)
      load()
    } catch (err) {
      setError(err?.message || 'Could not delete the slide.')
    }
  }

  return (
    <div>
      <PageHeader
        title="Homepage Hero"
        description="Full-width banner slides shown at the top of the homepage."
        actions={
          <Button onClick={openCreate}>
            <Plus size={16} /> New slide
          </Button>
        }
      />

      {error && <Banner onClose={() => setError('')}>{error}</Banner>}

      <p className="mb-4 rounded-xl border border-line bg-white px-4 py-3 text-xs text-muted">
        Only active slides are listed here. Unticking &ldquo;Active&rdquo; hides a slide from the site and from this list.
      </p>

      {loading ? (
        <Spinner label="Loading slides…" />
      ) : slides.length === 0 ? (
        <EmptyState
          title="No hero slides yet"
          description="Add a slide to feature it on the homepage."
          action={
            <Button onClick={openCreate}>
              <Plus size={16} /> New slide
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {slides.map((slide) => (
            <div key={slide.id} className="overflow-hidden rounded-2xl border border-line bg-white">
              <div className="relative h-40 bg-sage">
                {slide.image_url && (
                  <img src={resolveMediaUrl(slide.image_url)} alt="" className="h-full w-full object-cover" />
                )}
                <span className="absolute left-3 top-3">
                  <Badge tone={slide.is_active ? 'success' : 'warning'}>
                    {slide.is_active ? 'Active' : 'Hidden'}
                  </Badge>
                </span>
              </div>
              <div className="p-4">
                <p className="font-medium text-ink">{slide.title || 'Untitled'}</p>
                {slide.subtitle && <p className="mt-1 line-clamp-2 text-sm text-muted">{slide.subtitle}</p>}
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-muted">Order {slide.display_order}</span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(slide)}
                      className="rounded-lg p-2 text-muted hover:bg-sage hover:text-brand"
                      aria-label="Edit"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(slide)}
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

      <HeroForm open={formOpen} initial={editing} onClose={() => setFormOpen(false)} onSaved={load} />
    </div>
  )
}
