import React, { useState, useMemo } from 'react'
import { parseISO, isValid, isWithinInterval, startOfDay, endOfDay } from 'date-fns'
import { Search, ShoppingBag } from 'lucide-react'
import { PRODUCTS, PRODUCT_CONFIG } from '../utils/status'

const PRODUCT_COLORS = {
  Grok: { bar: 'bg-violet-500', light: 'bg-violet-100 dark:bg-violet-900/30', text: 'text-violet-700 dark:text-violet-300' },
  CapCut: { bar: 'bg-sky-500', light: 'bg-sky-100 dark:bg-sky-900/30', text: 'text-sky-700 dark:text-sky-300' },
  ChatGPT: { bar: 'bg-teal-500', light: 'bg-teal-100 dark:bg-teal-900/30', text: 'text-teal-700 dark:text-teal-300' },
}

export default function SalesRangeReport({ customers }) {
  const today = new Date().toISOString().slice(0, 10)
  const [from, setFrom] = useState(() => {
    const d = new Date()
    d.setDate(1)
    return d.toISOString().slice(0, 10)
  })
  const [to, setTo] = useState(today)

  const results = useMemo(() => {
    if (!from || !to) return null
    const start = startOfDay(parseISO(from))
    const end = endOfDay(parseISO(to))
    if (!isValid(start) || !isValid(end) || start > end) return null

    const counts = Object.fromEntries(PRODUCTS.map(p => [p, 0]))
    customers.forEach(c => {
      const raw = c.purchaseDate || c.createdAt
      if (!raw) return
      const date = parseISO(raw)
      if (!isValid(date)) return
      if (isWithinInterval(date, { start, end }) && counts[c.product] !== undefined) {
        counts[c.product]++
      }
    })
    const total = Object.values(counts).reduce((s, v) => s + v, 0)
    return { counts, total }
  }, [customers, from, to])

  const max = results ? Math.max(...Object.values(results.counts), 1) : 1

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 sm:p-5">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center shrink-0">
          <ShoppingBag size={17} className="text-indigo-600 dark:text-indigo-400" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Sales by Date Range</h2>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Filter by purchase date to see per-product totals</p>
        </div>
      </div>

      {/* Date pickers */}
      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <div className="flex-1">
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">From</label>
          <input
            type="date"
            value={from}
            max={to}
            onChange={e => setFrom(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
          />
        </div>
        <div className="flex-1">
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">To</label>
          <input
            type="date"
            value={to}
            min={from}
            onChange={e => setTo(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
          />
        </div>
      </div>

      {/* Results */}
      {results === null ? (
        <div className="py-6 text-center text-sm text-gray-400 dark:text-gray-500">
          Select a valid date range to see results.
        </div>
      ) : results.total === 0 ? (
        <div className="py-6 text-center">
          <Search size={28} className="mx-auto mb-2 text-gray-300 dark:text-gray-600" />
          <p className="text-sm font-medium text-gray-400 dark:text-gray-500">No sales in this range</p>
          <p className="text-xs text-gray-300 dark:text-gray-600 mt-1">Try a wider date range</p>
        </div>
      ) : (
        <div className="space-y-3">
          {PRODUCTS.map(p => {
            const count = results.counts[p]
            const pct = Math.round((count / max) * 100)
            const colors = PRODUCT_COLORS[p]
            const cfg = PRODUCT_CONFIG[p]
            return (
              <div key={p} className={`rounded-xl p-3 ${colors.light}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-sm font-semibold ${colors.text}`}>{p}</span>
                  <span className={`text-sm font-bold ${colors.text}`}>
                    {count} sold
                  </span>
                </div>
                <div className="h-2 rounded-full bg-black/10 dark:bg-black/20 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${colors.bar} transition-all duration-500`}
                    style={{ width: count === 0 ? '0%' : `${Math.max(pct, 4)}%` }}
                  />
                </div>
              </div>
            )
          })}

          {/* Total */}
          <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-700 mt-1">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Total sold</span>
            <span className="text-lg font-bold text-gray-900 dark:text-white">{results.total}</span>
          </div>
        </div>
      )}
    </div>
  )
}
