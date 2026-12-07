'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { adminApi } from '@/lib/admin'
import { resolveMediaUrl } from '@/lib/api'
import ServiceForm from '@/components/admin/ServiceForm'
import { PageHeader, Button, Spinner, Banner, Badge, EmptyState } from '@/components/admin/ui'

export default function AdminServicesPage() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminApi.getServices()
      setServices(res?.data || [])
    } catch (err) {
      setError(err?.message || 'Could not load services.')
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

  const openEdit = (service) => {
    setEditing(service)
    setFormOpen(true)
  }

  const handleDelete = async (service) => {
    if (!window.confirm(`Delete "${service.name}"? This cannot be undone.`)) return
    try {
      await adminApi.deleteService(service.id)
      load()
    } catch (err) {
      setError(err?.message || 'Could not delete the service.')
    }
  }

  return (
    <div>
      <PageHeader
        title="Services"
        description="Interior services shown on the storefront."
        actions={
          <Button onClick={openCreate}>
            <Plus size={16} /> New service
          </Button>
        }
      />

      {error && <Banner onClose={() => setError('')}>{error}</Banner>}

      {loading ? (
        <Spinner label="Loading services…" />
      ) : services.length === 0 ? (
        <EmptyState
          title="No services yet"
          description="Add a service to display it on the site."
          action={
            <Button onClick={openCreate}>
              <Plus size={16} /> New service
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[620px] text-sm">
            <thead className="border-b border-line bg-sage text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Service</th>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {services.map((service) => {
                const image = service.images?.[0]?.image_url
                return (
                  <tr key={service.id} className="hover:bg-sand">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-sage">
                          {image && (
                            <img src={resolveMediaUrl(image)} alt="" className="h-full w-full object-cover" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-ink">{service.name}</p>
                          {service.description && (
                            <p className="line-clamp-1 max-w-md text-xs text-muted">{service.description}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">{service.display_order}</td>
                    <td className="px-4 py-3">
                      <Badge tone={service.is_published ? 'success' : 'warning'}>
                        {service.is_published ? 'Published' : 'Draft'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(service)}
                          className="rounded-lg p-2 text-muted hover:bg-sage hover:text-brand"
                          aria-label="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(service)}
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

      <ServiceForm open={formOpen} initial={editing} onClose={() => setFormOpen(false)} onSaved={load} />
    </div>
  )
}
