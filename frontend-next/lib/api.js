// Thin fetch wrapper around the Flask REST API.
// All calls run client-side against process.env.NEXT_PUBLIC_API_URL as required
// by the static-export architecture (no API routes / server actions).

const RAW_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

// Normalise: strip any trailing slash. Must include the `/api` segment.
export const API_BASE = RAW_BASE.replace(/\/+$/, '')

// Origin used to resolve relative upload paths (e.g. "/uploads/products/1/x.webp").
// Derived by removing the trailing "/api" from the base URL.
export const MEDIA_ORIGIN = API_BASE.replace(/\/api$/, '')

/**
 * Resolve an image URL returned by the API into an absolute URL.
 * The backend stores relative paths like "/uploads/products/1/file.webp".
 */
export const resolveMediaUrl = (url) => {
  if (!url) return ''
  if (/^https?:\/\//i.test(url)) return url
  if (url.startsWith('//')) return `https:${url}`
  if (url.startsWith('/')) return `${MEDIA_ORIGIN}${url}`
  return `${MEDIA_ORIGIN}/${url}`
}

/**
 * Perform a GET request and return the parsed JSON payload.
 * The API always responds with { success, data } (or { success:false, error }).
 */
const request = async (path, params) => {
  const url = new URL(`${API_BASE}${path}`)

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value)
      }
    })
  }

  const response = await fetch(url.toString(), {
    headers: { Accept: 'application/json' },
    // Product data changes via admin; keep it reasonably fresh on each load.
    cache: 'no-store'
  })

  const payload = await response.json().catch(() => null)

  if (!response.ok || !payload) {
    const message =
      payload?.error?.message || payload?.message || `Request failed (${response.status})`
    throw new Error(message)
  }

  return payload
}

/* ----------------------------- Public endpoints ---------------------------- */

export const getProducts = (params = {}) => request('/v1/products', params)

export const getProduct = (slug) =>
  request(`/v1/products/${encodeURIComponent(slug)}`)

export const getRelatedProducts = (slug) =>
  request(`/v1/products/${encodeURIComponent(slug)}/related`)

export const getCategories = (params = {}) => request('/v1/categories', params)

export const getCategory = (slug) =>
  request(`/v1/categories/${encodeURIComponent(slug)}`)

export const getProjects = (params = {}) => request('/v1/projects', params)

export const getProject = (slug) =>
  request(`/v1/projects/${encodeURIComponent(slug)}`)

export const getServices = () => request('/v1/services')

export const getHero = () => request('/v1/homepage/hero')

export const getPromotions = () => request('/v1/promotions')

export const getSettings = () => request('/v1/settings')
