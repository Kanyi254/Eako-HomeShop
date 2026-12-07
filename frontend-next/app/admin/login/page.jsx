'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { LogIn, Loader2 } from 'lucide-react'
import { useAdminAuth } from '@/components/admin/AdminAuthProvider'
import { BRAND } from '@/lib/constants'

export default function AdminLoginPage() {
  const router = useRouter()
  const { login, ready, isAuthenticated } = useAdminAuth()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (ready && isAuthenticated) {
      router.replace('/admin')
    }
  }, [ready, isAuthenticated, router])

  const onChange = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }))

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(form.username.trim(), form.password)
      router.replace('/admin')
    } catch (err) {
      setError(err?.message || 'Unable to sign in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-dark px-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="inline-flex rounded-2xl bg-white px-4 py-2.5">
            <img
              src="/eako-trimmed.png"
              alt={BRAND.name}
              width={214}
              height={135}
              className="h-14 w-auto"
            />
          </div>
          <h1 className="mt-4 font-heading text-2xl text-white">Admin Panel</h1>
          <p className="mt-1 text-sm text-sage/70">Sign in to manage the {BRAND.name} storefront</p>
        </div>

        <form onSubmit={onSubmit} className="rounded-2xl bg-white p-6 shadow-soft">
          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <label className="mb-4 block">
            <span className="mb-1 block text-sm font-medium text-ink">Username</span>
            <input
              type="text"
              autoComplete="username"
              required
              value={form.username}
              onChange={onChange('username')}
              className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand-light/40"
              placeholder="admin"
            />
          </label>

          <label className="mb-6 block">
            <span className="mb-1 block text-sm font-medium text-ink">Password</span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={form.password}
              onChange={onChange('password')}
              className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand-light/40"
              placeholder="••••••••"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 font-medium text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? <Loader2 size={18} className="animate-spin" /> : <LogIn size={18} />}
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-sage/60">
          &copy; {new Date().getFullYear()} {BRAND.legalName}
        </p>
      </div>
    </div>
  )
}
