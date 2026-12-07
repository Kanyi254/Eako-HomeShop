// app/sitemap.js — generated as a static /sitemap.xml during `next build`.
// Lists the public marketing routes plus the furniture collections so search
// engines can discover every landing page.

import { COLLECTIONS } from '@/lib/constants'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://eakohomes.co.ke'

export default function sitemap() {
  const now = new Date()

  const staticRoutes = [
    { path: '', priority: 1, changeFrequency: 'weekly' },
    { path: '/about', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/projects', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/contact', priority: 0.7, changeFrequency: 'yearly' },
    { path: '/search', priority: 0.5, changeFrequency: 'monthly' }
  ].map(({ path, priority, changeFrequency }) => ({
    url: `${SITE_URL}${path}/`,
    lastModified: now,
    changeFrequency,
    priority
  }))

  const categoryRoutes = COLLECTIONS.map((collection) => ({
    url: `${SITE_URL}/category/?slug=${collection.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.7
  }))

  return [...staticRoutes, ...categoryRoutes]
}
