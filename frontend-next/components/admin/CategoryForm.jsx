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
  const [pendingFile, setPendingFile] = useState(null)
  const [pendingPreview, setPendingPreview] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef(null)
  const isEdit = Boolean(initial?.id)

  useEffect(() => {
    if (!open) return
    setError('')
    setImageUrl(initial?.image_url || null)
    setPendingFile(null)
    setPendingPreview(null)
    setForm({ ...EMPTY, ...(initial || {}), parent_id: initial?.parent_id ?? '' })
  }, [open, initial])

  // Revoke any object URL we created for a not-yet-saved file preview.
  useEffect(() => {
    return () => {
      if (pendingPreview) URL.revokeObjectURL(pendingPreview)
    }
  }, [pendingPreview])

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
      // image_url is intentionally omitted: the image is owned by the dedicated
      // upload/remove endpoints. Sending the stale value here would overwrite a
      // freshly uploaded image when the user clicks "Save changes".
      const payload = {
        name: form.name,
        description: form.description || null,
        parent_id: form.parent_id === '' ? null : Number(form.parent_id),
        display_order: Number(form.display_order) || 0,
        is_active: Boolean(form.is_active),
        meta_title: form.meta_title || null,
        meta_description: form.meta_description || null
      }

      if (isEdit) {
        await adminApi.updateCategory(initial.id, payload)
      } else {
        const created = await adminApi.createCategory(payload)
        const newId = created?.data?.id
        // If the user picked an image while creating, upload it now that we
        // have an id to attach it to.
        if (newId && pendingFile) {
          await adminApi.uploadCategoryImage(newId, pendingFile)
        }
      }

      await onSaved?.()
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
    setError('')

    // New category: we have no id yet, so stage the file and upload after save.
    if (!isEdit) {
      if (pendingPreview) URL.revokeObjectURL(pendingPreview)
      setPendingFile(file)
      setPendingPreview(URL.createObjectURL(file))
      return
    }

    setUploading(true)
    try {
      const res = await adminApi.uploadCategoryImage(initial.id, file)
      setImageUrl(res?.data?.image_url || null)
      await onSaved?.()
    } catch (err) {
      setError(err?.message || 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const handleRemoveImage = async () => {
    setError('')
    // New category: just clear the staged file.
    if (!isEdit) {
      if (pendingPreview) URL.revokeObjectURL(pendingPreview)
      setPendingFile(null)
      setPendingPreview(null)
      return
    }
    try {
      await adminApi.deleteCategoryImage(initial.id)
      setImageUrl(null)
      await onSaved?.()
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

        <Field
          label="Image"
          hint={isEdit ? 'Uploads save immediately.' : 'Selected image uploads when you create the category.'}
        >
          <div className="flex items-center gap-3">
            <div className="h-20 w-20 overflow-hidden rounded-xl border border-line bg-sage">
              {(isEdit ? imageUrl : pendingPreview) && (
                <img
                  src={isEdit ? resolveMediaUrl(imageUrl) : pendingPreview}
                  alt=""
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" type="button" onClick={() => fileRef.current?.click()} disabled={uploading}>
                {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                {isEdit ? (imageUrl ? 'Replace' : 'Upload') : pendingPreview ? 'Change' : 'Choose'}
              </Button>
              {(isEdit ? imageUrl : pendingPreview) && (
                <Button variant="danger" type="button" onClick={handleRemoveImage}>
                  <Trash2 size={16} /> Remove
                </Button>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleUpload} />
          </div>
        </Field>

      </form>
    </Modal>
  )
}
