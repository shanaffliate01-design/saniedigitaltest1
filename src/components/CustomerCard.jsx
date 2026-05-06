import React from 'react'
import { format, parseISO } from 'date-fns'
import { Pencil, Trash2, Calendar, FileText, ShieldCheck, ShieldOff, Mail } from 'lucide-react'
import StatusBadge from './StatusBadge'
import { getStatus, getDaysLeft, PRODUCT_CONFIG } from '../utils/status'

const PLATFORM_CONFIG = {
  Discord: { bg: 'bg-indigo-100 dark:bg-indigo-900/50', text: 'text-indigo-700 dark:text-indigo-300', label: 'Discord' },
  Telegram: { bg: 'bg-sky-100 dark:bg-sky-900/50', text: 'text-sky-700 dark:text-sky-300', label: 'Telegram' }
}

const PLATFORM_ICON = {
  Discord: (
    <svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/>
    </svg>
  ),
  Telegram: (
    <svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
    </svg>
  )
}

function fmt(dateStr) {
  try { return format(parseISO(dateStr), 'MMM d, yyyy') }
  catch { return dateStr || '—' }
}

const REPORT_STATUS_CONFIG = {
  pending:     { label: 'Pending Report',      icon: '🕐', badge: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-500/30 text-yellow-700 dark:text-yellow-400', ring: 'border-yellow-300 dark:border-yellow-500/50 ring-1 ring-yellow-200 dark:ring-yellow-500/20' },
  in_progress: { label: 'Report In Progress',  icon: '🔄', badge: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-500/30 text-blue-700 dark:text-blue-400',           ring: 'border-blue-300 dark:border-blue-500/50 ring-1 ring-blue-200 dark:ring-blue-500/20' },
  solved:      { label: 'Report Solved',        icon: '✅', badge: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-500/30 text-green-700 dark:text-green-400',       ring: 'border-green-300 dark:border-green-500/50 ring-1 ring-green-200 dark:ring-green-500/20' },
}

export default function CustomerCard({ customer, onEdit, onDelete, onView, reportStatus }) {
  const status = getStatus(customer.expiryDate)
  const daysLeft = getDaysLeft(customer.expiryDate)
  const productCfg = PRODUCT_CONFIG[customer.product] || { color: 'bg-gray-100 text-gray-600' }
  const platformCfg = PLATFORM_CONFIG[customer.platform] || PLATFORM_CONFIG.Discord

  const daysLabel = daysLeft === null ? '' :
    daysLeft < 0 ? `${Math.abs(daysLeft)}d ago` :
    daysLeft === 0 ? 'Today' :
    `${daysLeft}d left`

  const initial = (customer.username || '?').charAt(0).toUpperCase()

  const reportCfg = reportStatus ? REPORT_STATUS_CONFIG[reportStatus] : null

  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-2xl border shadow-sm hover:shadow-md transition-all duration-200 p-5 animate-fade-in group cursor-pointer ${
        reportCfg ? reportCfg.ring : 'border-gray-100 dark:border-gray-700'
      }`}
      onClick={() => onView && onView(customer)}
    >
      {reportCfg && (
        <div className={`flex items-center gap-1.5 border rounded-xl px-3 py-1.5 mb-3 ${reportCfg.badge}`}>
          <span className="text-xs">{reportCfg.icon}</span>
          <span className="text-xs font-medium">{reportCfg.label}</span>
        </div>
      )}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/60 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-semibold text-sm shrink-0">
            {initial}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-xs font-medium ${platformCfg.bg} ${platformCfg.text}`}>
                {PLATFORM_ICON[customer.platform] || PLATFORM_ICON.Discord}
                {platformCfg.label}
              </span>
            </div>
            <p className="font-semibold text-gray-900 dark:text-white text-sm mt-0.5">@{customer.username}</p>
          </div>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="flex items-center gap-2 mb-3">
        <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-medium ${productCfg.color}`}>
          {customer.product}
        </span>
        {customer.warranted ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400">
            <ShieldCheck size={10} />
            Warranted
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400">
            <ShieldOff size={10} />
            No Warranty
          </span>
        )}
      </div>

      {(customer.amountPaid != null || customer.cost != null) && (
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          {customer.amountPaid != null && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Paid: <span className="font-semibold text-gray-700 dark:text-gray-200">₱{Number(customer.amountPaid).toFixed(2)}</span>
            </span>
          )}
          {customer.amountPaid != null && customer.cost != null && (
            <span className="text-gray-300 dark:text-gray-600">·</span>
          )}
          {customer.amountPaid != null && customer.cost != null && (() => {
            const profit = Number(customer.amountPaid) - Number(customer.cost)
            return (
              <span className={`text-xs font-semibold ${profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                Profit: ₱{profit.toFixed(2)}
              </span>
            )
          })()}
        </div>
      )}

      <div className="space-y-1.5">
        {customer.email && (
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <Mail size={12} className="text-gray-400 dark:text-gray-500 shrink-0" />
            <span className="truncate">{customer.email}</span>
          </div>
        )}
        {customer.purchaseDate && (
          <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
            <Calendar size={12} className="text-gray-400 dark:text-gray-500 shrink-0" />
            <span>Purchased {fmt(customer.purchaseDate)}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <Calendar size={12} className="text-gray-400 dark:text-gray-500 shrink-0" />
          <span>Expires {fmt(customer.expiryDate)}</span>
          {daysLabel && (
            <span className={`font-medium ${
              status === 'expired' ? 'text-red-500' :
              status === 'expiring' ? 'text-amber-500' :
              'text-emerald-600 dark:text-emerald-400'
            }`}>
              · {daysLabel}
            </span>
          )}
        </div>
        {customer.notes && (
          <div className="flex items-start gap-2 text-xs text-gray-400 dark:text-gray-500">
            <FileText size={12} className="text-gray-300 dark:text-gray-600 shrink-0 mt-0.5" />
            <span className="line-clamp-2">{customer.notes}</span>
          </div>
        )}
      </div>

      <div className="flex gap-2 mt-4 pt-3 border-t border-gray-50 dark:border-gray-700 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-150">
        <button
          onClick={e => { e.stopPropagation(); onEdit(customer) }}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors">
          <Pencil size={12} />
          Edit
        </button>
        <button
          onClick={e => { e.stopPropagation(); onDelete(customer) }}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
          <Trash2 size={12} />
          Delete
        </button>
      </div>
    </div>
  )
}
