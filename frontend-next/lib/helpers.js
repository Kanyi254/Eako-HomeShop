import { BRAND, WHATSAPP_NUMBER } from './constants'

/**
 * Format a price in Kenyan Shillings.
 */
export const formatPrice = (amount) => {
  if (amount === null || amount === undefined || amount === '') return 'Price on request'
  return `KES ${Number(amount).toLocaleString('en-KE')}`
}

/**
 * Format a date (ISO string or Date) with a tiny built-in formatter so we do
 * not pull in extra dependencies for the static build.
 */
export const formatDate = (date, format = 'MMM DD, YYYY') => {
  if (!date) return ''
  const d = new Date(date)
  if (isNaN(d.getTime())) return ''

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const day = d.getDate().toString().padStart(2, '0')
  const month = months[d.getMonth()]
  const year = d.getFullYear()

  return format
    .replace('YYYY', year)
    .replace('MMM', month)
    .replace('MM', (d.getMonth() + 1).toString().padStart(2, '0'))
    .replace('DD', day)
}

/**
 * Truncate text to a maximum length.
 */
export const truncateText = (text, maxLength = 200, suffix = '…') => {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength).trim() + suffix
}

/**
 * Human-readable availability label.
 */
export const getAvailabilityLabel = (availability) => {
  const labels = {
    in_stock: 'In Stock',
    pre_order: 'Pre-order',
    out_of_stock: 'Out of Stock'
  }
  return labels[availability] || ''
}

/**
 * Tailwind text colour class for an availability state.
 */
export const getAvailabilityColor = (availability) => {
  const colors = {
    in_stock: 'text-brand',
    pre_order: 'text-amber-600',
    out_of_stock: 'text-red-600'
  }
  return colors[availability] || 'text-muted'
}

/**
 * Generate the pre-filled WhatsApp message for a given context.
 */
export const generateWhatsAppMessage = (type, data) => {
  if (type === 'product') {
    const name = data?.name || 'product'
    const sku = data?.sku ? ` (${data.sku})` : ''
    return `Hello ${BRAND.name}, I'm interested in the ${name}${sku}. Please share more details and pricing.`
  }
  if (type === 'project') {
    const name = data?.name || 'project'
    return `Hello ${BRAND.name}, I'd like to inquire about your project "${name}".`
  }
  if (type === 'service') {
    const name = data?.name || 'service'
    return `Hello ${BRAND.name}, I'm interested in your ${name} service. Please tell me more.`
  }
  if (type === 'category') {
    const name = data?.name || 'collection'
    return `Hello ${BRAND.name}, I'd like to see your ${name} range. Please share your catalogue and pricing.`
  }
  return `Hello ${BRAND.name}, I'd like to enquire about your furniture and services.`
}

/**
 * Build a wa.me URL from a phone number and a message.
 */
export const buildWhatsAppUrl = (phoneNumber = WHATSAPP_NUMBER, message = '') => {
  const cleanPhone = String(phoneNumber).replace(/[^0-9]/g, '')
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
}
