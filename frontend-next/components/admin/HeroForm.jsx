'use client'

import { useEffect, useState } from 'react'
import { adminApi } from '@/lib/admin'
import { resolveMediaUrl } from '@/lib/api'
import { Modal, Button, Field, Input, Checkbox, Banner } from './ui'

const EMPTY = {
  title: '',
  subtitle: '',
  image_url: '',
  cta_text: '',
  cta_link: '',
  display_order: 0,
  is_active: true,
  start_date: '',
  end_date: ''
}

const toLocal = (value) => (value ? value.slice(0, 16) : '')

export default function HeroForm({ open, initial, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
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

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!form.title.trim()) return setError('Title is required.')
    if (!form.image_url.trim()) return setError('Image URL is required.')
    setSaving(true)
    try {
      const payload = {
        ...form,
        display_order: Number(form.display_order) || 0,
        start_date: form.start_date || null,
        end_date: form.end_date || null
      }
      if (isEdit) await adminApi.updateHero(initial.id, payload)
      else await adminApi.createHero(payload)
      await onSaved()
      onClose()
    } catch (err) {
      setError(err?.message || 'Could not save the slide.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit hero slide' : 'New hero slide'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="hero-form" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create slide'}
          </Button>
        </>
      }
    >
      <form id="hero-form" onSubmit={submit} className="space-y-4">
        {error && <Banner>{error}</Banner>}

        <Field label="Title" required>
          <Input value={form.title} onChange={(e) => set('title', e.target.value)} />
        </Field>

        <Field label="Subtitle">
          <Input value={form.subtitle || ''} onChange={(e) => set('subtitle', e.target.value)} />
        </Field>

        <Field label="Image URL" required hint="Path or full URL to the hero image (e.g. /uploads/banners/hero.jpg).">
          <Input value={form.image_url} onChange={(e) => set('image_url', e.target.value)} />
        </Field>

        {form.image_url && (
          <div className="h-28 w-full overflow-hidden rounded-xl border border-line bg-sage">
            <img src={resolveMediaUrl(form.image_url)} alt="" className="h-full w-full object-cover" />
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="CTA text">
            <Input value={form.cta_text || ''} onChange={(e) => set('cta_text', e.target.value)} />
          </Field>
          <Field label="CTA link">
            <Input value={form.cta_link || ''} onChange={(e) => set('cta_link', e.target.value)} />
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
          <Field label="Start date">
            <Input type="datetime-local" value={form.start_date} onChange={(e) => set('start_date', e.target.value)} />
          </Field>
          <Field label="End date">
            <Input type="datetime-local" value={form.end_date} onChange={(e) => set('end_date', e.target.value)} />
          </Field>
        </div>
      </form>
    </Modal>
  )
}
