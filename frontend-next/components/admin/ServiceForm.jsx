'use client'

import { useEffect, useState } from 'react'
import { adminApi } from '@/lib/admin'
import { Modal, Button, Field, Input, Textarea, Checkbox, Banner } from './ui'
import ImageUploader from './ImageUploader'

const EMPTY = {
  name: '',
  description: '',
  benefits: '',
  process: '',
  is_published: true,
  display_order: 0,
  meta_title: '',
  meta_description: ''
}

export default function ServiceForm({ open, initial, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY)
  const [images, setImages] = useState([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const isEdit = Boolean(initial?.id)

  useEffect(() => {
    if (!open) return
    setError('')
    setImages(initial?.images || [])
    setForm({ ...EMPTY, ...(initial || {}) })
  }, [open, initial])

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!form.name.trim()) return setError('Service name is required.')
    setSaving(true)
    try {
      const payload = { ...form, display_order: Number(form.display_order) || 0 }
      if (isEdit) await adminApi.updateService(initial.id, payload)
      else await adminApi.createService(payload)
      await onSaved()
      onClose()
    } catch (err) {
      setError(err?.message || 'Could not save the service.')
    } finally {
      setSaving(false)
    }
  }

  const uploadImage = async (file) => {
    try {
      const res = await adminApi.uploadServiceImage(initial.id, file)
      setImages((prev) => [...prev, res.data])
      onSaved?.()
    } catch (err) {
      setError(err?.message || 'Upload failed.')
    }
  }

  const deleteImage = async (imageId) => {
    try {
      await adminApi.deleteServiceImage(imageId)
      setImages((prev) => prev.filter((img) => img.id !== imageId))
      onSaved?.()
    } catch (err) {
      setError(err?.message || 'Could not delete the image.')
    }
  }

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit service' : 'New service'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="service-form" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create service'}
          </Button>
        </>
      }
    >
      <form id="service-form" onSubmit={submit} className="space-y-4">
        {error && <Banner>{error}</Banner>}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Name" required>
            <Input value={form.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="Display order">
            <Input
              type="number"
              value={form.display_order}
              onChange={(e) => set('display_order', e.target.value)}
            />
          </Field>
        </div>

        <Field label="Description">
          <Textarea rows={4} value={form.description || ''} onChange={(e) => set('description', e.target.value)} />
        </Field>

        <Field label="Benefits" hint="One benefit per line.">
          <Textarea rows={4} value={form.benefits || ''} onChange={(e) => set('benefits', e.target.value)} />
        </Field>

        <Field label="Process" hint="One step per line.">
          <Textarea rows={4} value={form.process || ''} onChange={(e) => set('process', e.target.value)} />
        </Field>

        <div className="flex flex-wrap gap-5 rounded-xl bg-sage px-4 py-3">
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
