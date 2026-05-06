import React from 'react'
import { format, parseISO } from 'date-fns'
import { X, Mail, Calendar, FileText, ShieldCheck, ShieldOff, Pencil, DollarSign, TrendingUp, TrendingDown } from 'lucide-react'
import StatusBadge from './StatusBadge'
import { getStatus, getDaysLeft, PRODUCT_CONFIG } from '../utils/status'

const PLATFORM_CONFIG = {
  Discord: { bg: 'bg-indigo-100 dark:bg-indigo-900/50', text: 'text-indigo-700 dark:text-indigo-300' },
  Telegram: { bg: 'bg-sky-100 dark:bg-sky-900/50', text: 'text-sky-700 dark:text-sky-300' }
}

const PLATFORM_ICON = {
  Discord: (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/>
    </svg>
  ),
  Telegram: (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
    </svg>
  )
}

function fmt(dateStr) {
  try { return format(parseISO(dateStr), 'MMM d, yyyy') }
  catch { return dateStr || '—' }
}

function Row({ icon: Icon, label, value, valueClass = '' }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3 py-3 border-b border-gray-50 dark:border-gray-700 last:border-0">
      <div className="w-7 h-7 rounded-lg bg-gray-50 dark:bg-gray-700 flex items-center justify-center shrink-0 mt-0.5">
        <Icon size={13} className="text-gray-400 dark:text-gray-500" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-400 dark:text-gray-500 mb-0.5">{label}</p>
        <p className={`text-sm font-medium text-gray-800 dark:text-gray-200 break-words ${valueClass}`}>{value}</p>
      </div>
    </div>
  )
}

export default function CustomerViewModal({ open, customer, onClose, onEdit }) {
  if (!open || !customer) return null

  const status = getStatus(customer.expiryDate)
  const daysLeft = getDaysLeft(customer.expiryDate)
  const productCfg = PRODUCT_CONFIG[customer.product] || { color: 'bg-gray-100 text-gray-600' }
  const platformCfg = PLATFORM_CONFIG[customer.platform] || PLATFORM_CONFIG.Discord
  const initial = (customer.username || '?').charAt(0).toUpperCase()

  const daysLabel = daysLeft === null ? null :
    daysLeft < 0 ? `Expired ${Math.abs(daysLeft)} day${Math.abs(daysLeft) !== 1 ? 's' : ''} ago` :
    daysLeft === 0 ? 'Expires today' :
    `${daysLeft} day${daysLeft !== 1 ? 's' : ''} left`

  const daysColor = status === 'expired' ? 'text-red-500' :
    status === 'expiring' ? 'text-amber-500' : 'text-emerald-600 dark:text-emerald-400'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-sm animate-slide-in max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">Customer Details</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 transition-colors">
            <X size={17} />
          </button>
        </div>

        {/* Profile */}
        <div className="px-5 pt-5 pb-4 flex items-center gap-4 border-b border-gray-50 dark:border-gray-700">
          <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-indigo-900/60 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-bold text-xl shrink-0">
            {initial}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-gray-900 dark:text-white text-base truncate">@{customer.username}</p>
            <div className="flex items-center flex-wrap gap-1.5 mt-1.5">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${platformCfg.bg} ${platformCfg.text}`}>
                {PLATFORM_ICON[customer.platform] || PLATFORM_ICON.Discord}
                {customer.platform}
              </span>
              <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${productCfg.color}`}>
                {customer.product}
              </span>
              <StatusBadge status={status} />
            </div>
          </div>
        </div>

        {/* Expiry highlight */}
        {daysLabel && (
          <div className={`mx-5 mt-4 px-4 py-2.5 rounded-xl flex items-center justify-between ${
            status === 'expired' ? 'bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800' :
            status === 'expiring' ? 'bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800' :
            'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800'
          }`}>
            <span className="text-xs text-gray-500 dark:text-gray-400">Subscription</span>
            <span className={`text-sm font-semibold ${daysColor}`}>{daysLabel}</span>
          </div>
        )}

        {/* Details */}
        <div className="px-5 pt-3 pb-2">
          {customer.email && <Row icon={Mail} label="Account Email" value={customer.email} />}
          <Row icon={Calendar} label="Purchase Date" value={customer.purchaseDate ? fmt(customer.purchaseDate) : null} />
          <Row icon={Calendar} label="Expiry Date" value={customer.expiryDate ? fmt(customer.expiryDate) : null} />
          <Row
            icon={customer.warranted ? ShieldCheck : ShieldOff}
            label="Warranty"
            value={customer.warranted ? 'Warranted' : 'No Warranty'}
            valueClass={customer.warranted ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}
          />
          {customer.notes && <Row icon={FileText} label="Notes" value={customer.notes} />}

          {(customer.amountPaid != null || customer.cost != null) && (
            <div className="mt-1 pt-1">
              <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-2">Pricing</p>
              <div className="grid grid-cols-3 gap-2">
                {customer.amountPaid != null && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-2.5 text-center">
                    <DollarSign size={13} className="mx-auto mb-1 text-blue-500" />
                    <p className="text-xs text-blue-500 dark:text-blue-400">Revenue</p>
                    <p className="text-sm font-bold text-blue-700 dark:text-blue-300">₱{Number(customer.amountPaid).toFixed(2)}</p>
                  </div>
                )}
                {customer.cost != null && (
                  <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-2.5 text-center">
                    <TrendingDown size={13} className="mx-auto mb-1 text-orange-500" />
                    <p className="text-xs text-orange-500 dark:text-orange-400">Cost</p>
                    <p className="text-sm font-bold text-orange-700 dark:text-orange-300">₱{Number(customer.cost).toFixed(2)}</p>
                  </div>
                )}
                {customer.amountPaid != null && customer.cost != null && (() => {
                  const profit = Number(customer.amountPaid) - Number(customer.cost)
                  const isPos = profit >= 0
                  return (
                    <div className={`rounded-xl p-2.5 text-center ${isPos ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-red-50 dark:bg-red-900/20'}`}>
                      <TrendingUp size={13} className={`mx-auto mb-1 ${isPos ? 'text-emerald-500' : 'text-red-500'}`} />
                      <p className={`text-xs ${isPos ? 'text-emerald-500 dark:text-emerald-400' : 'text-red-500'}`}>Profit</p>
                      <p className={`text-sm font-bold ${isPos ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-600 dark:text-red-400'}`}>₱{profit.toFixed(2)}</p>
                    </div>
                  )
                })()}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 pb-5 pt-3 border-t border-gray-50 dark:border-gray-700">
          <button
            onClick={() => { onClose(); onEdit(customer) }}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors shadow-sm"
          >
            <Pencil size={14} />
            Edit Customer
          </button>
        </div>
      </div>
    </div>
  )
}
