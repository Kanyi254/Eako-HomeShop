// app/robots.js — generated as a static /robots.txt during `next build`.
// Points crawlers at the sitemap and keeps the admin area out of search.

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://eakohomes.co.ke'

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/admin/']
      }
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL
  }
}
