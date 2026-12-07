'use client'

import { useRef, useState } from 'react'
import { Upload, Trash2, Loader2 } from 'lucide-react'
import { resolveMediaUrl } from '@/lib/api'
import { cx } from './ui'

// Generic multi-image manager used by products, projects and services.
// `images` is an array of { id, image_url, alt_text }.
export default function ImageUploader({ images = [], onUpload, onDelete, disabled }) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const handleFiles = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      await onUpload(file)
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id) => {
    setDeletingId(id)
    try {
      await onDelete(id)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {images.map((image) => (
          <div
            key={image.id}
            className="group relative h-24 w-24 overflow-hidden rounded-xl border border-line bg-sage"
          >
            <img
              src={resolveMediaUrl(image.image_url)}
              alt={image.alt_text || ''}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={() => handleDelete(image.id)}
              disabled={disabled || deletingId === image.id}
              className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-red-600 shadow-sm hover:bg-white disabled:opacity-60"
              aria-label="Delete image"
            >
              {deletingId === image.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={disabled || uploading}
          className={cx(
            'flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line bg-white text-xs text-muted transition hover:border-brand hover:text-brand',
            (disabled || uploading) && 'cursor-not-allowed opacity-60'
          )}
        >
          {uploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
          {uploading ? 'Uploading' : 'Add image'}
        </button>
      </div>

      <input ref={inputRef} type="file" accept="image/*" hidden onChange={handleFiles} />
    </div>
  )
}
