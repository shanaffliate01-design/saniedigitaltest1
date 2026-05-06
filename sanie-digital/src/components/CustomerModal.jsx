import React, { useState, useEffect, useMemo } from 'react'
import { X, Calendar, RefreshCw } from 'lucide-react'
import { PRODUCTS } from '../utils/status'
import { format, addDays, parseISO, differenceInDays, isValid } from 'date-fns'

const todayStr = () => format(new Date(), 'yyyy-MM-dd')

const QUICK_DAYS = [7, 30, 60, 90]

function calcExpiry(purchaseDate, days) {
  try {
    const base = parseISO(purchaseDate)
    if (!isValid(base) || !days || days < 1) return null
    return format(addDays(base, Number(days)), 'yyyy-MM-dd')
  } catch { return null }
}

function getDuration(purchaseDate, expiryDate) {
  try {
    const p = parseISO(purchaseDate)
    const e = parseISO(expiryDate)
    if (!isValid(p) || !isValid(e)) return ''
    const d = differenceInDays(e, p)
    return d > 0 ? String(d) : ''
  } catch { return '' }
}

const empty = {
  username: '',
  platform: 'Discord',
  product: 'ChatGPT',
  email: '',
  duration: '',
  warranted: false,
  notes: '',
  amountPaid: '',
  cost: ''
}

export default function CustomerModal({ open, onClose, onSave, initial }) {
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (open) {
      if (initial) {
        setForm({
          ...empty,
          ...initial,
          warranted: !!initial.warranted,
          duration: getDuration(initial.purchaseDate, initial.expiryDate)
        })
      } else {
        setForm({ ...empty })
      }
      setErrors({})
    }
  }, [open, initial])

  const purchaseDate = initial?.purchaseDate || todayStr()

  const expiryDate = useMemo(() => calcExpiry(purchaseDate, form.duration), [purchaseDate, form.duration])

  function validate() {
    const e = {}
    if (!form.username.trim()) e.username = 'Username is required'
    if (!form.duration || Number(form.duration) < 1) e.duration = 'Enter a valid number of days'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(ev) {
    ev.preventDefault()
    if (!validate()) return
    onSave({
      username: form.username,
      platform: form.platform,
      product: form.product,
      email: form.email,
      purchaseDate,
      expiryDate,
      duration: Number(form.duration),
      warranted: form.warranted,
      notes: form.notes,
      amountPaid: form.amountPaid !== '' ? Number(form.amountPaid) : null,
      cost: form.cost !== '' ? Number(form.cost) : null
    })
    onClose()
  }

  function handleRenew() {
    setForm(f => ({ ...f }))
  }

  function set(field) {
    return e => setForm(f => ({ ...f, [field]: e.target.value }))
  }

  if (!open) return null

  const isEdit = !!initial
  const purchaseFmt = format(parseISO(purchaseDate), 'MMM d, yyyy')
  const expiryFmt = expiryDate ? format(parseISO(expiryDate), 'MMM d, yyyy') : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md animate-slide-in max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {isEdit ? 'Edit Customer' : 'Add Customer'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Platform</label>
            <div className="flex gap-2">
              {['Discord', 'Telegram'].map(p => (
                <button key={p} type="button"
                  onClick={() => setForm(f => ({ ...f, platform: p }))}
                  className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                    form.platform === p
                      ? p === 'Discord'
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                        : 'bg-sky-500 border-sky-500 text-white shadow-sm'
                      : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-500'
                  }`}
                >
                  {p === 'Discord' ? '🎮 Discord' : '✈️ Telegram'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {form.platform} Username *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">@</span>
              <input
                value={form.username}
                onChange={set('username')}
                placeholder={form.platform === 'Discord' ? 'username#0000' : 'username'}
                className={`w-full pl-7 pr-3 py-2.5 rounded-xl border text-sm outline-none transition-all focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 dark:bg-gray-700 dark:text-white dark:placeholder-gray-500 ${errors.username ? 'border-red-400 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 dark:border-gray-600 bg-gray-50'}`}
              />
            </div>
            {errors.username && <p className="text-xs text-red-500 mt-1">{errors.username}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product *</label>
            <select
              value={form.product}
              onChange={set('product')}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white text-sm outline-none transition-all focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
            >
              {PRODUCTS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Account Email</label>
            <input
              type="email"
              value={form.email}
              onChange={set('email')}
              placeholder="e.g. account@gmail.com"
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white dark:placeholder-gray-500 text-sm outline-none transition-all focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Duration (days) *
            </label>
            <div className="flex gap-2 mb-2">
              {QUICK_DAYS.map(d => (
                <button key={d} type="button"
                  onClick={() => setForm(f => ({ ...f, duration: String(d) }))}
                  className={`flex-1 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                    Number(form.duration) === d
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-indigo-300 dark:hover:border-indigo-600'
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
            <input
              type="number"
              min="1"
              max="3650"
              value={form.duration}
              onChange={set('duration')}
              placeholder="e.g. 30"
              className={`w-full px-3 py-2.5 rounded-xl border text-sm outline-none transition-all focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 dark:bg-gray-700 dark:text-white dark:placeholder-gray-500 ${errors.duration ? 'border-red-400 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 dark:border-gray-600 bg-gray-50'}`}
            />
            {errors.duration && <p className="text-xs text-red-500 mt-1">{errors.duration}</p>}

            {expiryFmt && (
              <div className="mt-2 px-3 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-100 dark:border-indigo-800">
                <div className="flex items-center gap-2 text-xs text-indigo-700 dark:text-indigo-300">
                  <Calendar size={12} />
                  <span>
                    <span className="text-indigo-500 dark:text-indigo-400">Purchased:</span> {purchaseFmt}
                    <span className="mx-2 text-indigo-300 dark:text-indigo-600">→</span>
                    <span className="text-indigo-500 dark:text-indigo-400">Expires:</span> <span className="font-semibold">{expiryFmt}</span>
                  </span>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Warranty</label>
            <div className="flex gap-2">
              {[{ label: '✓ Warranted', val: true }, { label: '✗ Not Warranted', val: false }].map(({ label, val }) => (
                <button key={label} type="button"
                  onClick={() => setForm(f => ({ ...f, warranted: val }))}
                  className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                    form.warranted === val
                      ? val
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                        : 'bg-red-500 border-red-500 text-white shadow-sm'
                      : 'border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-500'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Pricing */}
          <div className="rounded-xl border border-gray-200 dark:border-gray-600 overflow-hidden">
            <div className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Pricing</p>
            </div>
            <div className="p-3 space-y-3">
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Amount Paid by Customer</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₱</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.amountPaid}
                      onChange={set('amountPaid')}
                      placeholder="0.00"
                      className="w-full pl-6 pr-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
                    />
                  </div>
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Your Cost (supplier)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₱</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.cost}
                      onChange={set('cost')}
                      placeholder="0.00"
                      className="w-full pl-6 pr-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
                    />
                  </div>
                </div>
              </div>
              {form.amountPaid !== '' && form.cost !== '' && (
                <div className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold ${
                  Number(form.amountPaid) - Number(form.cost) >= 0
                    ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                    : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400'
                }`}>
                  <span className="font-medium text-xs">Profit</span>
                  <span>₱{(Number(form.amountPaid) - Number(form.cost)).toFixed(2)}</span>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes</label>
            <textarea
              value={form.notes}
              onChange={set('notes')}
              placeholder="Any extra info..."
              rows={2}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white dark:placeholder-gray-500 text-sm outline-none transition-all focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 resize-none"
            />
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              Cancel
            </button>
            <button type="submit"
              className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors shadow-sm">
              {isEdit ? 'Save Changes' : 'Add Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
