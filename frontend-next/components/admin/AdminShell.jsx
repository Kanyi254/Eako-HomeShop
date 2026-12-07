'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Images,
  Sparkles,
  Tag,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X
} from 'lucide-react'
import { useAdminAuth } from './AdminAuthProvider'
import { Spinner, cx } from './ui'

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/projects', label: 'Projects', icon: Images },
  { href: '/admin/services', label: 'Services', icon: Sparkles },
  { href: '/admin/promotions', label: 'Promotions', icon: Tag },
  { href: '/admin/hero', label: 'Homepage Hero', icon: Images },
  { href: '/admin/settings', label: 'Settings', icon: Settings }
]

export default function AdminShell({ children }) {
  const pathname = usePathname() || ''
  const router = useRouter()
  const { ready, isAuthenticated, user, logout } = useAdminAuth()
  const [navOpen, setNavOpen] = useState(false)

  const isLogin = pathname === '/admin/login' || pathname === '/admin/login/'

  useEffect(() => {
    setNavOpen(false)
  }, [pathname])

  // Guard: redirect unauthenticated users to the login screen.
  useEffect(() => {
    if (isLogin) return
    if (ready && !isAuthenticated) {
      router.replace('/admin/login')
    }
  }, [ready, isAuthenticated, isLogin, router])

  // Login page renders bare (no sidebar, no guard).
  if (isLogin) return <>{children}</>

  if (!ready) {
    return <Spinner label="Checking session…" />
  }

  if (!isAuthenticated) {
    return <Spinner label="Redirecting to sign in…" />
  }

  const isActive = (item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href)

  return (
    <div className="min-h-screen bg-sand lg:flex">
      {/* Sidebar */}
      <aside
        className={cx(
          'fixed inset-y-0 left-0 z-50 w-64 transform bg-brand-dark text-sage transition-transform lg:static lg:translate-x-0',
          navOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="inline-flex rounded-lg bg-white px-2 py-1">
              <img src="/eako-trimmed.png" alt="Eako" width={214} height={135} className="h-8 w-auto" />
            </span>
            <span className="font-heading text-lg text-white">Admin</span>
          </Link>
          <button type="button" className="lg:hidden" onClick={() => setNavOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="mt-2 flex flex-col gap-1 px-3">
          {NAV.map(({ href, label, icon: Icon, exact }) => (
            <Link
              key={href}
              href={href}
              className={cx(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                isActive({ href, exact })
                  ? 'bg-white/10 text-white'
                  : 'text-sage/80 hover:bg-white/5 hover:text-white'
              )}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="absolute inset-x-0 bottom-0 border-t border-white/10 p-3">
          <Link
            href="/"
            target="_blank"
            className="mb-2 flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-sage/80 hover:bg-white/5 hover:text-white"
          >
            <ExternalLink size={16} /> View storefront
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-sage/80 hover:bg-white/5 hover:text-white"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      {navOpen && (
        <div className="fixed inset-0 z-40 bg-ink/40 lg:hidden" onClick={() => setNavOpen(false)} />
      )}

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-sand/95 px-4 backdrop-blur lg:px-8">
          <button
            type="button"
            className="rounded-md p-2 text-ink lg:hidden"
            onClick={() => setNavOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <div className="text-right">
              <p className="font-medium text-ink">{user?.username || 'Admin'}</p>
              <p className="text-xs capitalize text-muted">{user?.role || 'admin'}</p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white">
              {(user?.username || 'A').charAt(0).toUpperCase()}
            </span>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  )
}
