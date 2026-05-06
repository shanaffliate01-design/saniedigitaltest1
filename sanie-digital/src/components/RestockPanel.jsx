import React, { useMemo } from 'react'
import { PackageSearch, AlertTriangle, XCircle } from 'lucide-react'
import { getStatus } from '../utils/status'
import { PRODUCT_CONFIG, PRODUCTS } from '../utils/status'

export default function RestockPanel({ customers }) {
  const restock = useMemo(() => {
    return PRODUCTS.map(product => {
      const expiring = customers.filter(c => c.product === product && getStatus(c.expiryDate) === 'expiring').length
      const expired  = customers.filter(c => c.product === product && getStatus(c.expiryDate) === 'expired').length
      return { product, expiring, expired, total: expiring + expired }
    }).filter(r => r.total > 0)
  }, [customers])

  const totalNeeded = restock.reduce((s, r) => s + r.total, 0)

  if (restock.length === 0) return null

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-amber-200 dark:border-amber-500/30 shadow-sm p-4 sm:p-5">
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-500/15 flex items-center justify-center shrink-0">
          <PackageSearch size={18} className="text-amber-600 dark:text-amber-400" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
            Restock Needed
            <span className="ml-2 inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-500 text-white text-xs font-bold">{totalNeeded}</span>
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {totalNeeded} subscription{totalNeeded !== 1 ? 's' : ''} need renewal — expired or expiring within 7 days
          </p>
        </div>
      </div>

      {/* Product rows */}
      <div className="space-y-2">
        {restock.map(({ product, expiring, expired }) => {
          const cfg = PRODUCT_CONFIG[product] || { color: 'bg-gray-100 text-gray-600' }
          return (
            <div key={product} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-700">
              <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${cfg.color}`}>{product}</span>
              <div className="flex items-center gap-3 ml-auto flex-wrap justify-end">
                {expiring > 0 && (
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle size={12} className="text-amber-500 shrink-0" />
                    <span className="text-xs text-amber-600 dark:text-amber-400 font-medium whitespace-nowrap">
                      {expiring} expiring soon
                    </span>
                  </div>
                )}
                {expired > 0 && (
                  <div className="flex items-center gap-1.5">
                    <XCircle size={12} className="text-red-500 shrink-0" />
                    <span className="text-xs text-red-600 dark:text-red-400 font-medium whitespace-nowrap">
                      {expired} expired
                    </span>
                  </div>
                )}
                <span className="text-xs font-bold text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-gray-600 px-2 py-0.5 rounded-lg whitespace-nowrap">
                  Restock {expiring + expired}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Footer tip */}
      <p className="text-xs text-gray-400 dark:text-gray-500 mt-3 flex items-center gap-1.5">
        <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600 shrink-0" />
        Contact your supplier before these accounts lapse to avoid service gaps.
      </p>
    </div>
  )
}
