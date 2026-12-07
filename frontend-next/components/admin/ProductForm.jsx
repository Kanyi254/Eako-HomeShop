'use client'

import { useEffect, useState } from 'react'
import { adminApi } from '@/lib/admin'
import { Modal, Button, Field, Input, Textarea, Select, Checkbox, Banner } from './ui'
import ImageUploader from './ImageUploader'

const EMPTY = {
  name: '',
  sku: '',
  category_id: '',
  description: '',
  price: '',
  sale_price: '',
  is_price_on_request: false,
  price_display: '',
  availability: 'in_stock',
  dimensions: '',
  material: '',
  colour: '',
  features: '',
  is_featured: false,
  is_new: false,
  is_bestseller: false,
  is_published: true,
  meta_title: '',
  meta_description: ''
}

export default function ProductForm({ open, initial, categories, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY)
  const [images, setImages] = useState([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const isEdit = Boolean(initial?.id)

  useEffect(() => {
    if (!open) return
    setError('')
    setImages(initial?.images || [])
    setForm({ ...EMPTY, ...(initial || {}), category_id: initial?.category_id ?? '' })
  }, [open, initial])

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const buildPayload = () => {
    const payload = { ...form, category_id: Number(form.category_id) }
    ;['price', 'sale_price'].forEach((key) => {
      if (payload[key] === '' || payload[key] === null) payload[key] = null
    })
    ;['sku', 'price_display', 'dimensions', 'material', 'colour'].forEach((key) => {
      if (payload[key] === '') payload[key] = null
    })
    return payload
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!form.name.trim()) return setError('Product name is required.')
    if (!form.category_id) return setError('Please choose a category.')
    setSaving(true)
    try {
      if (isEdit) await adminApi.updateProduct(initial.id, buildPayload())
      else await adminApi.createProduct(buildPayload())
      await onSaved()
      onClose()
    } catch (err) {
      setError(err?.message || 'Could not save the product.')
    } finally {
      setSaving(false)
    }
  }

  const uploadImage = async (file) => {
    try {
      const res = await adminApi.uploadProductImage(initial.id, file)
      setImages((prev) => [...prev, res.data])
      onSaved?.()
    } catch (err) {
      setError(err?.message || 'Upload failed.')
    }
  }

  const deleteImage = async (imageId) => {
    try {
      await adminApi.deleteProductImage(imageId)
      setImages((prev) => prev.filter((img) => img.id !== imageId))
      onSaved?.()
    } catch (err) {
      setError(err?.message || 'Could not delete the image.')
    }
  }

  return (
    <Modal
      open={open}
      title={isEdit ? 'Edit product' : 'New product'}
      onClose={onClose}
      size="xl"
      footer={
        <>
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="product-form" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
          </Button>
        </>
      }
    >
      <form id="product-form" onSubmit={submit} className="space-y-4">
        {error && <Banner>{error}</Banner>}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Name" required>
            <Input value={form.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="SKU">
            <Input value={form.sku || ''} onChange={(e) => set('sku', e.target.value)} />
          </Field>
          <Field label="Category" required>
            <Select value={form.category_id} onChange={(e) => set('category_id', e.target.value)}>
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Availability">
            <Select value={form.availability} onChange={(e) => set('availability', e.target.value)}>
              <option value="in_stock">In stock</option>
              <option value="pre_order">Pre-order</option>
              <option value="out_of_stock">Out of stock</option>
            </Select>
          </Field>
          <Field label="Price (KES)">
            <Input type="number" step="0.01" value={form.price} onChange={(e) => set('price', e.target.value)} />
          </Field>
          <Field label="Sale price (KES)">
            <Input type="number" step="0.01" value={form.sale_price} onChange={(e) => set('sale_price', e.target.value)} />
          </Field>
          <Field label="Price display text" hint="Overrides the numeric price when set.">
            <Input value={form.price_display || ''} onChange={(e) => set('price_display', e.target.value)} />
          </Field>
          <div className="flex items-end">
            <Checkbox
              label="Price on request"
              checked={form.is_price_on_request}
              onChange={(e) => set('is_price_on_request', e.target.checked)}
            />
          </div>
        </div>

        <Field label="Description">
          <Textarea rows={3} value={form.description || ''} onChange={(e) => set('description', e.target.value)} />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Dimensions">
            <Input value={form.dimensions || ''} onChange={(e) => set('dimensions', e.target.value)} />
          </Field>
          <Field label="Material">
            <Input value={form.material || ''} onChange={(e) => set('material', e.target.value)} />
          </Field>
          <Field label="Colour">
            <Input value={form.colour || ''} onChange={(e) => set('colour', e.target.value)} />
          </Field>
        </div>

        <Field label="Features" hint="One feature per line.">
          <Textarea rows={3} value={form.features || ''} onChange={(e) => set('features', e.target.value)} />
        </Field>

        <div className="flex flex-wrap gap-5 rounded-xl bg-sage px-4 py-3">
          <Checkbox label="Featured" checked={form.is_featured} onChange={(e) => set('is_featured', e.target.checked)} />
          <Checkbox label="New" checked={form.is_new} onChange={(e) => set('is_new', e.target.checked)} />
          <Checkbox label="Bestseller" checked={form.is_bestseller} onChange={(e) => set('is_bestseller', e.target.checked)} />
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
          <Field label="Images" hint="Uploads save immediately. The first image is the primary one.">
            <ImageUploader images={images} onUpload={uploadImage} onDelete={deleteImage} disabled={saving} />
          </Field>
        )}
      </form>
    </Modal>
  )
}
