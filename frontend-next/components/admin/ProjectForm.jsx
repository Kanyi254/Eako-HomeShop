'use client'

import { useEffect, useState } from 'react'
import { adminApi } from '@/lib/admin'
import { Modal, Button, Field, Input, Textarea, Checkbox, Banner } from './ui'
import ImageUploader from './ImageUploader'

const EMPTY = {
  name: '',
  category: '',
  location: '',
  description: '',
  completion_date: '',
  is_featured: false,
  is_published: true,
  meta_title: '',
  meta_description: ''
}

export default function ProjectForm({ open, initial, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY)
  const [images, setImages] = useState([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const isEdit = Boolean(initial?.id)

  useEffect(() => {
    if (!open) return
    setError('')
    setImages(initial?.images || [])
    setForm({
      ...EMPTY,
      ...(initial || {}),
      completion_date: initial?.completion_date ? initial.completion_date.slice(0, 10) : ''
    })
  }, [open, initial])

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!form.name.trim()) return setError('Project name is required.')
    setSaving(true)
    try {
      const payload = { ...form, completion_date: form.completion_date || null }
      if (isEdit) await adminApi.updateProject(initial.id, payload)
      else await adminApi.createProject(payload)
      await onSaved()
      onClose()
    } catch (err) {
      setError(err?.message || 'Could not save the project.')
    } finally {
      setSaving(false)
    }
  }

  const uploadImage = async (file) => {
    try {
      const res = await adminApi.uploadProjectImage(initial.id, file)
      setImages((prev) => [...prev, res.data])
      onSaved?.()
    } catch (err) {
      setError(err?.message || 'Upload failed.')
    }
  }

  const deleteImage = async (imageId) => {
    try {
      await adminApi.deleteProjectImage(imageId)
      setImages((prev) => prev.filter((img) => img.id !== imageId))
      onSaved?.()
    } catch (err) {
      setError(err?.message || 'Could not delete the image.')
    }
  }

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit project' : 'New project'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="project-form" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create project'}
          </Button>
        </>
      }
    >
      <form id="project-form" onSubmit={submit} className="space-y-4">
        {error && <Banner>{error}</Banner>}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Name" required>
            <Input value={form.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="Category" hint="e.g. Residential, Office">
            <Input value={form.category || ''} onChange={(e) => set('category', e.target.value)} />
          </Field>
          <Field label="Location">
            <Input value={form.location || ''} onChange={(e) => set('location', e.target.value)} />
          </Field>
          <Field label="Completion date">
            <Input type="date" value={form.completion_date} onChange={(e) => set('completion_date', e.target.value)} />
          </Field>
        </div>

        <Field label="Description">
          <Textarea rows={4} value={form.description || ''} onChange={(e) => set('description', e.target.value)} />
        </Field>

        <div className="flex flex-wrap gap-5 rounded-xl bg-sage px-4 py-3">
          <Checkbox label="Featured" checked={form.is_featured} onChange={(e) => set('is_featured', e.target.checked)} />
          <Checkbox label="Published" checked={form.is_published} onChange={(e) => set('is_published', e.target.checked)} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Meta title">
            <Input value={form.meta_title || ''} onChange={(e) => set('meta_title', e.target.value)} />
          </Field>
          <Field label="Meta description">
            <Input value={form.meta_description || ''} onChange={(e) => set('meta_description', e.target.value)} />
          </Field>
        </div>

        {isEdit && (
          <Field label="Images" hint="Uploads save immediately.">
            <ImageUploader images={images} onUpload={uploadImage} onDelete={deleteImage} disabled={saving} />
          </Field>
        )}
      </form>
    </Modal>
  )
}
