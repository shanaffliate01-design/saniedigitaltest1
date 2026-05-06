import { differenceInDays, parseISO, isValid } from 'date-fns'

export function getStatus(expiryDate) {
  if (!expiryDate) return 'unknown'
  const date = typeof expiryDate === 'string' ? parseISO(expiryDate) : expiryDate
  if (!isValid(date)) return 'unknown'
  const days = differenceInDays(date, new Date())
  if (days < 0) return 'expired'
  if (days <= 7) return 'expiring'
  return 'active'
}

export function getDaysLeft(expiryDate) {
  if (!expiryDate) return null
  const date = typeof expiryDate === 'string' ? parseISO(expiryDate) : expiryDate
  if (!isValid(date)) return null
  return differenceInDays(date, new Date())
}

export const STATUS_CONFIG = {
  active: {
    label: 'Active',
    bg: 'bg-emerald-100',
    text: 'text-emerald-700',
    dot: 'bg-emerald-500',
    border: 'border-emerald-200'
  },
  expiring: {
    label: 'Expiring Soon',
    bg: 'bg-amber-100',
    text: 'text-amber-700',
    dot: 'bg-amber-500',
    border: 'border-amber-200'
  },
  expired: {
    label: 'Expired',
    bg: 'bg-red-100',
    text: 'text-red-700',
    dot: 'bg-red-500',
    border: 'border-red-200'
  },
  unknown: {
    label: 'Unknown',
    bg: 'bg-gray-100',
    text: 'text-gray-600',
    dot: 'bg-gray-400',
    border: 'border-gray-200'
  }
}

export const PRODUCTS = ['Grok', 'CapCut', 'ChatGPT']

export const PRODUCT_CONFIG = {
  Grok: { color: 'bg-violet-100 text-violet-700', accent: '#7c3aed' },
  CapCut: { color: 'bg-sky-100 text-sky-700', accent: '#0284c7' },
  ChatGPT: { color: 'bg-teal-100 text-teal-700', accent: '#0d9488' }
}
