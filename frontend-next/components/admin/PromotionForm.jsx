'use client'

import { useEffect, useRef, useState } from 'react'
import { Upload, Loader2 } from 'lucide-react'
import { adminApi } from '@/lib/admin'
import { resolveMediaUrl } from '@/lib/api'
import { Modal, Button, Field, Input, Textarea, Checkbox, Banner } from './ui'

const EMPTY = {
  title: '',
  description: '',
  discount_text: '',
  image_url: '',
  cta_text: '',
  cta_link: '',
  display_order: 0,
  is_active: true,
  start_date: '',
  end_date: ''
}

const toLocal = (value) => (value ? value.slice(0, 16) : '')

export default function PromotionForm({ open, initial, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef(null)
  const isEdit = Boolean(initial?.id)

  useEffect(() => {
    if (!open) return
    setError('')
    setForm({
      ...EMPTY,
      ...(initial || {}),
      start_date: toLocal(initial?.start_date),
      end_date: toLocal(initial?.end_date)
    })
  }, [open, initial])

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const handleUpload = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const res = await adminApi.uploadPromotionImage(file)
      set('image_url', res?.data?.image_url || '')
    } catch (err) {
      setError(err?.message || 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!form.title.trim()) return setError('Title is required.')
    setSaving(true)
    try {
      const payload = {
        ...form,
        display_order: Number(form.display_order) || 0,
        start_date: form.start_date || null,
        end_date: form.end_date || null
      }
      if (isEdit) await adminApi.updatePromotion(initial.id, payload)
      else await adminApi.createPromotion(payload)
      await onSaved()
      onClose()
    } catch (err) {
      setError(err?.message || 'Could not save the promotion.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit promotion' : 'New promotion'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="promotion-form" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create promotion'}
          </Button>
        </>
      }
    >
      <form id="promotion-form" onSubmit={submit} className="space-y-4">
        {error && <Banner>{error}</Banner>}

        <Field label="Title" required>
          <Input value={form.title} onChange={(e) => set('title', e.target.value)} />
        </Field>

        <Field label="Description">
          <Textarea rows={3} value={form.description || ''} onChange={(e) => set('description', e.target.value)} />
        </Field>

        <Field label="Discount badge" hint="Short callout shown as a badge, e.g. “30% OFF” or “CHRISTMAS SALE”.">
          <Input value={form.discount_text || ''} onChange={(e) => set('discount_text', e.target.value)} />
        </Field>

        <Field
          label="Image"
          hint="Upload an image directly, or paste a path/full URL (e.g. /uploads/promotions/christmas.webp)."
        >
          <div className="flex items-start gap-3">
            <div className="h-24 w-40 shrink-0 overflow-hidden rounded-xl border border-line bg-sage">
              {form.image_url ? (
                <img src={resolveMediaUrl(form.image_url)} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-muted">
                  No image
                </div>
              )}
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <Button
                variant="secondary"
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                {form.image_url ? 'Replace image' : 'Upload image'}
              </Button>
              <Input
                value={form.image_url || ''}
                onChange={(e) => set('image_url', e.target.value)}
                placeholder="/uploads/promotions/christmas.webp"
              />
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleUpload} />
            </div>
          </div>
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="CTA text">
            <Input value={form.cta_text || ''} onChange={(e) => set('cta_text', e.target.value)} />
          </Field>
          <Field label="CTA link">
            <Input
              value={form.cta_link || ''}
              onChange={(e) => set('cta_link', e.target.value)}
              placeholder="/category?slug=beds-bedroom"
            />
          </Field>
          <Field label="Display order">
            <Input
              type="number"
              value={form.display_order}
              onChange={(e) => set('display_order', e.target.value)}
            />
          </Field>
          <div className="flex items-end">
            <Checkbox label="Active" checked={form.is_active} onChange={(e) => set('is_active', e.target.checked)} />
          </div>
          <Field label="Start date" hint="Leave empty to start immediately.">
            <Input type="datetime-local" value={form.start_date} onChange={(e) => set('start_date', e.target.value)} />
          </Field>
          <Field label="End date" hint="Leave empty to run indefinitely.">
            <Input type="datetime-local" value={form.end_date} onChange={(e) => set('end_date', e.target.value)} />
          </Field>
        </div>
      </form>
    </Modal>
  )
}
