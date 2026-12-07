'use client'

import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import { adminApi } from '@/lib/admin'
import { resolveMediaUrl } from '@/lib/api'
import ProjectForm from '@/components/admin/ProjectForm'
import { PageHeader, Button, Input, Spinner, Banner, Badge, EmptyState } from '@/components/admin/ui'

const PER_PAGE = 20

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState([])
  const [pagination, setPagination] = useState({ current_page: 1, pages: 1, total: 0 })
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await adminApi.getProjects({ page, per_page: PER_PAGE, search: search || undefined })
      setProjects(res?.data?.projects || [])
      setPagination(res?.data?.pagination || { current_page: 1, pages: 1, total: 0 })
    } catch (err) {
      setError(err?.message || 'Could not load projects.')
    } finally {
      setLoading(false)
    }
  }, [page, search])

  useEffect(() => {
    load()
  }, [load])

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (project) => {
    setEditing(project)
    setFormOpen(true)
  }

  const handleDelete = async (project) => {
    if (!window.confirm(`Delete "${project.name}"? This cannot be undone.`)) return
    try {
      await adminApi.deleteProject(project.id)
      load()
    } catch (err) {
      setError(err?.message || 'Could not delete the project.')
    }
  }

  return (
    <div>
      <PageHeader
        title="Projects"
        description="Showcase completed interior work."
        actions={
          <Button onClick={openCreate}>
            <Plus size={16} /> New project
          </Button>
        }
      />

      {error && <Banner onClose={() => setError('')}>{error}</Banner>}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-[200px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <Input
            className="pl-9"
            placeholder="Search projects…"
            value={search}
            onChange={(e) => {
              setPage(1)
              setSearch(e.target.value)
            }}
          />
        </div>
        <span className="text-sm text-muted">{pagination.total} total</span>
      </div>

      {loading ? (
        <Spinner label="Loading projects…" />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Add your first project to showcase it."
          action={
            <Button onClick={openCreate}>
              <Plus size={16} /> New project
            </Button>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="border-b border-line bg-sage text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {projects.map((project) => {
                const image = project.images?.[0]?.image_url
                return (
                  <tr key={project.id} className="hover:bg-sand">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-sage">
                          {image && (
                            <img src={resolveMediaUrl(image)} alt="" className="h-full w-full object-cover" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-ink">{project.name}</p>
                          <p className="text-xs text-muted">{project.location || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted">{project.category || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        <Badge tone={project.is_published ? 'success' : 'warning'}>
                          {project.is_published ? 'Published' : 'Draft'}
                        </Badge>
                        {project.is_featured && <Badge>Featured</Badge>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(project)}
                          className="rounded-lg p-2 text-muted hover:bg-sage hover:text-brand"
                          aria-label="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(project)}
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

      <ProjectForm open={formOpen} initial={editing} onClose={() => setFormOpen(false)} onSaved={load} />

    </div>
  )
}
