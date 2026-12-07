'use client'

import { useEffect, useRef, useState } from 'react'
import { Upload, Trash2, Loader2 } from 'lucide-react'
import { adminApi } from '@/lib/admin'
import { resolveMediaUrl } from '@/lib/api'
import { Modal, Button, Field, Input, Textarea, Select, Checkbox, Banner } from './ui'

const EMPTY = {
  name: '',
  description: '',
  parent_id: '',
  display_order: 0,
  is_active: true,
  meta_title: '',
  meta_description: ''
}

const descendantIds = (list, rootId) => {
  const result = new Set()
  const walk = (pid) =>
    list.forEach((cat) => {
      if (cat.parent_id === pid) {
        result.add(cat.id)
        walk(cat.id)
      }
    })
  walk(rootId)
  return result
}

export default function CategoryForm({ open, initial, categories, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY)
  const [imageUrl, setImageUrl] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef(null)
  const isEdit = Boolean(initial?.id)

  useEffect(() => {
    if (!open) return
    setError('')
    setImageUrl(initial?.image_url || null)
    setForm({ ...EMPTY, ...(initial || {}), parent_id: initial?.parent_id ?? '' })
  }, [open, initial])

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const parentOptions = categories.filter((cat) => {
    if (!isEdit) return true
    if (cat.id === initial.id) return false
    return !descendantIds(categories, initial.id).has(cat.id)
  })

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!form.name.trim()) return setError('Category name is required.')
    setSaving(true)
    try {
      const payload = {
        ...form,
        parent_id: form.parent_id === '' ? null : Number(form.parent_id),
        display_order: Number(form.display_order) || 0
      }
      if (isEdit) await adminApi.updateCategory(initial.id, payload)
      else await adminApi.createCategory(payload)
      await onSaved()
      onClose()
    } catch (err) {
      setError(err?.message || 'Could not save the category.')
    } finally {
      setSaving(false)
    }
  }

  const handleUpload = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const res = await adminApi.uploadCategoryImage(initial.id, file)
      setImageUrl(res?.data?.image_url || null)
      onSaved?.()
    } catch (err) {
      setError(err?.message || 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const handleRemoveImage = async () => {
    setError('')
    try {
      await adminApi.deleteCategoryImage(initial.id)
      setImageUrl(null)
      onSaved?.()
    } catch (err) {
      setError(err?.message || 'Could not remove the image.')
    }
  }

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit category' : 'New category'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="category-form" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create category'}
          </Button>
        </>
      }
    >
      <form id="category-form" onSubmit={submit} className="space-y-4">
        {error && <Banner>{error}</Banner>}

        <Field label="Name" required>
          <Input value={form.name} onChange={(e) => set('name', e.target.value)} />
        </Field>

        <Field label="Description">
          <Textarea rows={3} value={form.description || ''} onChange={(e) => set('description', e.target.value)} />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Parent category">
            <Select value={form.parent_id} onChange={(e) => set('parent_id', e.target.value)}>
              <option value="">None (top level)</option>
              {parentOptions.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Display order">
            <Input
              type="number"
              value={form.display_order}
              onChange={(e) => set('display_order', e.target.value)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Meta title">
            <Input value={form.meta_title || ''} onChange={(e) => set('meta_title', e.target.value)} />
          </Field>
          <Field label="Meta description">
            <Input value={form.meta_description || ''} onChange={(e) => set('meta_description', e.target.value)} />
          </Field>
        </div>

        <Checkbox label="Active" checked={form.is_active} onChange={(e) => set('is_active', e.target.checked)} />

        {isEdit && (
          <Field label="Image" hint="Uploads save immediately.">
            <div className="flex items-center gap-3">
              <div className="h-20 w-20 overflow-hidden rounded-xl border border-line bg-sage">
                {imageUrl && <img src={resolveMediaUrl(imageUrl)} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" type="button" onClick={() => fileRef.current?.click()} disabled={uploading}>
                  {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                  {imageUrl ? 'Replace' : 'Upload'}
                </Button>
                {imageUrl && (
                  <Button variant="danger" type="button" onClick={handleRemoveImage}>
                    <Trash2 size={16} /> Remove
                  </Button>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleUpload} />
            </div>
          </Field>
        )}

      </form>
    </Modal>
  )
}
