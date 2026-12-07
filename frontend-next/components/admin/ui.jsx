'use client'

import { useEffect } from 'react'
import { X, Loader2 } from 'lucide-react'

export const cx = (...classes) => classes.filter(Boolean).join(' ')

export function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-muted">
      <Loader2 className="animate-spin" size={18} />
      <span>{label}</span>
    </div>
  )
}

const BTN_BASE =
  'inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-light disabled:cursor-not-allowed disabled:opacity-60'

const BTN_VARIANTS = {
  primary: 'bg-brand px-5 py-2.5 text-white hover:bg-brand-dark',
  secondary: 'border border-line bg-white px-5 py-2.5 text-ink hover:bg-sage',
  danger: 'bg-red-600 px-5 py-2.5 text-white hover:bg-red-700',
  ghost: 'px-3 py-1.5 text-muted hover:bg-sage hover:text-ink'
}

export function Button({ variant = 'primary', className, children, ...props }) {
  return (
    <button className={cx(BTN_BASE, BTN_VARIANTS[variant], className)} {...props}>
      {children}
    </button>
  )
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-heading text-2xl text-ink md:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Banner({ variant = 'error', children, onClose }) {
  if (!children) return null
  const styles =
    variant === 'success'
      ? 'border-brand/30 bg-mint text-brand-dark'
      : 'border-red-200 bg-red-50 text-red-700'
  return (
    <div className={cx('mb-4 flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm', styles)}>
      <span>{children}</span>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss" className="shrink-0 opacity-70 hover:opacity-100">
          <X size={16} />
        </button>
      )}
    </div>
  )
}

export function Badge({ tone = 'neutral', children }) {
  const tones = {
    neutral: 'bg-sage text-muted',
    success: 'bg-mint text-brand',
    warning: 'bg-amber-100 text-amber-700',
    danger: 'bg-red-100 text-red-700'
  }
  return (
    <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', tones[tone])}>
      {children}
    </span>
  )
}

export function Field({ label, hint, error, required, children, className }) {
  return (
    <label className={cx('block', className)}>
      {label && (
        <span className="mb-1 block text-sm font-medium text-ink">
          {label}
          {required && <span className="text-red-600"> *</span>}
        </span>
      )}
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  )
}

const INPUT_CLASS =
  'w-full rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand-light/40'

export function Input({ className, ...props }) {
  return <input className={cx(INPUT_CLASS, className)} {...props} />
}

export function Textarea({ className, rows = 3, ...props }) {
  return <textarea rows={rows} className={cx(INPUT_CLASS, className)} {...props} />
}

export function Select({ className, children, ...props }) {
  return (
    <select className={cx(INPUT_CLASS, className)} {...props}>
      {children}
    </select>
  )
}

export function Checkbox({ label, className, ...props }) {
  return (
    <label className={cx('flex items-center gap-2 text-sm text-ink', className)}>
      <input type="checkbox" className="h-4 w-4 rounded border-line text-brand focus:ring-brand" {...props} />
      {label}
    </label>
  )
}

export function EmptyState({ title = 'Nothing here yet', description, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-white py-16 text-center">
      <p className="font-medium text-ink">{title}</p>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  )
}

export function Modal({ open, title, onClose, children, footer, size = 'lg' }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  const widths = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' }

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-ink/40 p-4 backdrop-blur-sm">
      <div className={cx('my-8 w-full rounded-2xl bg-white shadow-soft', widths[size])}>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-heading text-lg text-ink">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-full p-1 text-muted hover:bg-sage" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-5 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-line px-5 py-4">{footer}</div>}
      </div>
    </div>
  )
}
