'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Package, FolderTree, Images, Sparkles, ArrowRight } from 'lucide-react'
import { adminApi } from '@/lib/admin'
import { useAdminAuth } from '@/components/admin/AdminAuthProvider'
import { PageHeader, Spinner, Banner } from '@/components/admin/ui'

const countTree = (nodes = []) =>
  nodes.reduce((sum, node) => sum + 1 + countTree(node.children || []), 0)

const STAT_CARDS = [
  { key: 'products', label: 'Products', href: '/admin/products', icon: Package },
  { key: 'categories', label: 'Categories', href: '/admin/categories', icon: FolderTree },
  { key: 'projects', label: 'Projects', href: '/admin/projects', icon: Images },
  { key: 'services', label: 'Services', href: '/admin/services', icon: Sparkles }
]

export default function AdminDashboardPage() {
  const { user } = useAdminAuth()
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const [products, projects, categories, services] = await Promise.all([
          adminApi.getProducts({ per_page: 1 }),
          adminApi.getProjects({ per_page: 1 }),
          adminApi.getCategories(),
          adminApi.getServices()
        ])
        if (!active) return
        setStats({
          products: products?.data?.pagination?.total ?? 0,
          projects: projects?.data?.pagination?.total ?? 0,
          categories: countTree(categories?.data || []),
          services: (services?.data || []).length
        })
      } catch (err) {
        if (active) setError(err?.message || 'Could not load dashboard data.')
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  return (
    <div>
      <PageHeader
        title={`Welcome back${user?.username ? `, ${user.username}` : ''}`}
        description="A quick overview of your storefront content."
      />

      {error && <Banner>{error}</Banner>}

      {!stats && !error ? (
        <Spinner label="Loading overview…" />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {STAT_CARDS.map(({ key, label, href, icon: Icon }) => (
              <Link
                key={key}
                href={href}
                className="group rounded-2xl border border-line bg-white p-5 transition hover:border-brand hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sage text-brand">
                    <Icon size={22} />
                  </span>
                  <ArrowRight size={18} className="text-muted transition group-hover:text-brand" />
                </div>
                <p className="mt-4 font-heading text-3xl text-ink">{stats?.[key] ?? '—'}</p>
                <p className="text-sm text-muted">{label}</p>
              </Link>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-line bg-white p-6">
            <h2 className="font-heading text-lg text-ink">Quick actions</h2>
            <p className="mt-1 text-sm text-muted">Jump straight into managing your content.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/admin/products" className="rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-dark">
                Add a product
              </Link>
              <Link href="/admin/projects" className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-medium text-ink hover:bg-sage">
                Add a project
              </Link>
              <Link href="/admin/settings" className="rounded-full border border-line bg-white px-5 py-2.5 text-sm font-medium text-ink hover:bg-sage">
                Edit site settings
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
