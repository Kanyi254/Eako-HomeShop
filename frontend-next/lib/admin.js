// Admin API client for the Eako Homes Flask backend.
// The storefront is a static export (no server routes), so the admin panel
// runs fully client-side: it stores the JWT in localStorage and sends it as a
// `Authorization: Bearer <token>` header on every /api/admin/* request.

import { API_BASE } from './api'

export const TOKEN_KEY = 'eako_admin_token'
export const USER_KEY = 'eako_admin_user'

/* ------------------------------ Token storage ----------------------------- */

export const getToken = () =>
  typeof window === 'undefined' ? null : window.localStorage.getItem(TOKEN_KEY)

export const setToken = (token) => {
  if (typeof window !== 'undefined') window.localStorage.setItem(TOKEN_KEY, token)
}

export const getStoredUser = () => {
  if (typeof window === 'undefined') return null
  try {
    return JSON.parse(window.localStorage.getItem(USER_KEY) || 'null')
  } catch {
    return null
  }
}

export const setStoredUser = (user) => {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user))
  }
}

export const clearAuth = () => {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(TOKEN_KEY)
  window.localStorage.removeItem(USER_KEY)
}

/* ------------------------------- Error type ------------------------------- */

export class AdminApiError extends Error {
  constructor(message, status, code) {
    super(message)
    this.name = 'AdminApiError'
    this.status = status
    this.code = code
  }
}

const redirectToLogin = () => {
  if (typeof window === 'undefined') return
  if (window.location.pathname.includes('/admin/login')) return
  window.location.assign('/admin/login/')
}

/**
 * Core request helper for the admin API.
 * Resolves the parsed `{ success, data }` payload or throws an AdminApiError.
 * A 401 clears the stored token and redirects to the login screen.
 */
const adminRequest = async (path, { method = 'GET', body, formData, params } = {}) => {
  const url = new URL(`${API_BASE}/admin${path}`)

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value)
      }
    })
  }

  const headers = { Accept: 'application/json' }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let payload
  if (formData) {
    payload = formData
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(url.toString(), { method, headers, body: payload })
  } catch (networkError) {
    throw new AdminApiError(
      'Could not reach the API. Check your connection and the API base URL.',
      0,
      'NETWORK_ERROR'
    )
  }

  const data = await response.json().catch(() => null)

  if (response.status === 401) {
    clearAuth()
    redirectToLogin()
  }

  if (!response.ok || !data || data.success === false) {
    const message =
      data?.error?.message || data?.message || `Request failed (${response.status})`
    throw new AdminApiError(message, response.status, data?.error?.code)
  }

  return data
}

const buildFormData = (file, field = 'image') => {
  const fd = new FormData()
  fd.append(field, file)
  return fd
}

/* -------------------------------- Endpoints ------------------------------- */

export const adminApi = {
  // Auth
  login: (username, password) =>
    adminRequest('/auth/login', { method: 'POST', body: { username, password } }),
  me: () => adminRequest('/auth/me'),
  logout: () => adminRequest('/auth/logout', { method: 'POST' }),

  // Products
  getProducts: (params) => adminRequest('/products', { params }),
  getProduct: (id) => adminRequest(`/products/${id}`),
  createProduct: (body) => adminRequest('/products', { method: 'POST', body }),
  updateProduct: (id, body) => adminRequest(`/products/${id}`, { method: 'PUT', body }),
  deleteProduct: (id) => adminRequest(`/products/${id}`, { method: 'DELETE' }),
  uploadProductImage: (id, file) =>
    adminRequest(`/products/${id}/images`, { method: 'POST', formData: buildFormData(file) }),
  deleteProductImage: (imageId) =>
    adminRequest(`/products/images/${imageId}`, { method: 'DELETE' }),

  // Categories
  getCategories: () => adminRequest('/categories'),
  createCategory: (body) => adminRequest('/categories', { method: 'POST', body }),
  updateCategory: (id, body) => adminRequest(`/categories/${id}`, { method: 'PUT', body }),
  deleteCategory: (id) => adminRequest(`/categories/${id}`, { method: 'DELETE' }),
  uploadCategoryImage: (id, file) =>
    adminRequest(`/categories/${id}/image`, { method: 'POST', formData: buildFormData(file) }),
  deleteCategoryImage: (id) => adminRequest(`/categories/${id}/image`, { method: 'DELETE' }),

  // Projects
  getProjects: (params) => adminRequest('/projects', { params }),
  createProject: (body) => adminRequest('/projects', { method: 'POST', body }),
  updateProject: (id, body) => adminRequest(`/projects/${id}`, { method: 'PUT', body }),
  deleteProject: (id) => adminRequest(`/projects/${id}`, { method: 'DELETE' }),
  uploadProjectImage: (id, file) =>
    adminRequest(`/projects/${id}/images`, { method: 'POST', formData: buildFormData(file) }),
  deleteProjectImage: (imageId) =>
    adminRequest(`/projects/images/${imageId}`, { method: 'DELETE' }),

  // Services
  getServices: () => adminRequest('/services'),
  createService: (body) => adminRequest('/services', { method: 'POST', body }),
  updateService: (id, body) => adminRequest(`/services/${id}`, { method: 'PUT', body }),
  deleteService: (id) => adminRequest(`/services/${id}`, { method: 'DELETE' }),
  uploadServiceImage: (id, file) =>
    adminRequest(`/services/${id}/images`, { method: 'POST', formData: buildFormData(file) }),
  deleteServiceImage: (imageId) =>
    adminRequest(`/services/images/${imageId}`, { method: 'DELETE' }),

  // Homepage hero banners
  getHero: () => adminRequest('/homepage/hero'),
  createHero: (body) => adminRequest('/homepage/hero', { method: 'POST', body }),
  updateHero: (id, body) => adminRequest(`/homepage/hero/${id}`, { method: 'PUT', body }),
  deleteHero: (id) => adminRequest(`/homepage/hero/${id}`, { method: 'DELETE' }),
  uploadHeroImage: (file) =>
    adminRequest('/homepage/hero/upload', { method: 'POST', formData: buildFormData(file) }),

  // Promotions
  getPromotions: () => adminRequest('/promotions'),
  createPromotion: (body) => adminRequest('/promotions', { method: 'POST', body }),
  updatePromotion: (id, body) => adminRequest(`/promotions/${id}`, { method: 'PUT', body }),
  deletePromotion: (id) => adminRequest(`/promotions/${id}`, { method: 'DELETE' }),
  uploadPromotionImage: (file) =>
    adminRequest('/promotions/upload', { method: 'POST', formData: buildFormData(file) }),

  // Settings
  getSettings: () => adminRequest('/settings'),
  updateSettings: (body) => adminRequest('/settings', { method: 'PUT', body })
}

/* --------------------------------- Helpers -------------------------------- */

// Flatten the nested category tree returned by GET /admin/categories into a
// flat list with a human-readable, indented `label` for <select> menus.
export function flattenCategoryTree(nodes = [], depth = 0) {
  return nodes.reduce((acc, node) => {
    acc.push({ ...node, depth, label: `${'\u2014 '.repeat(depth)}${node.name}` })
    if (node.children?.length) {
      acc.push(...flattenCategoryTree(node.children, depth + 1))
    }
    return acc
  }, [])
}

