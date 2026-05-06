import React, { useState, useMemo } from 'react'
import { parseISO, isValid, isWithinInterval, startOfDay, endOfDay } from 'date-fns'
import { TrendingUp, TrendingDown, DollarSign, Search } from 'lucide-react'
import { PRODUCTS, PRODUCT_CONFIG } from '../utils/status'

const PRODUCT_COLORS = {
  Grok:    { bar: 'bg-violet-500', light: 'bg-violet-50 dark:bg-violet-900/20', text: 'text-violet-700 dark:text-violet-300' },
  CapCut:  { bar: 'bg-sky-500',    light: 'bg-sky-50 dark:bg-sky-900/20',       text: 'text-sky-700 dark:text-sky-300'    },
  ChatGPT: { bar: 'bg-teal-500',   light: 'bg-teal-50 dark:bg-teal-900/20',     text: 'text-teal-700 dark:text-teal-300'  },
}

function SummaryCard({ icon: Icon, label, value, colorClass, bgClass }) {
  return (
    <div className={`flex-1 rounded-xl p-3 ${bgClass} flex flex-col gap-1`}>
      <div className={`flex items-center gap-1.5 ${colorClass}`}>
        <Icon size={13} />
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className={`text-lg font-bold ${colorClass}`}>₱{value}</p>
    </div>
  )
}

export default function ProfitTracker({ customers }) {
  const today = new Date().toISOString().slice(0, 10)
  const [from, setFrom] = useState(() => {
    const d = new Date(); d.setDate(1)
    return d.toISOString().slice(0, 10)
  })
  const [to, setTo] = useState(today)

  const results = useMemo(() => {
    if (!from || !to) return null
    const start = startOfDay(parseISO(from))
    const end   = endOfDay(parseISO(to))
    if (!isValid(start) || !isValid(end) || start > end) return null

    let totalRevenue = 0, totalCost = 0
    const byProduct = Object.fromEntries(
      PRODUCTS.map(p => [p, { revenue: 0, cost: 0, profit: 0, count: 0 }])
    )

    customers.forEach(c => {
      const raw = c.purchaseDate || c.createdAt
      if (!raw) return
      const date = parseISO(raw)
      if (!isValid(date) || !isWithinInterval(date, { start, end })) return
      if (!byProduct[c.product]) return

      const revenue = c.amountPaid != null ? Number(c.amountPaid) : 0
      const cost    = c.cost != null       ? Number(c.cost)       : 0
      const profit  = revenue - cost

      byProduct[c.product].revenue += revenue
      byProduct[c.product].cost    += cost
      byProduct[c.product].profit  += profit
      byProduct[c.product].count   += 1

      totalRevenue += revenue
      totalCost    += cost
    })

    const totalProfit = totalRevenue - totalCost
    return { byProduct, totalRevenue, totalCost, totalProfit }
  }, [customers, from, to])

  const hasData = results && Object.values(results.byProduct).some(r => r.count > 0)
  const maxProfit = results ? Math.max(...Object.values(results.byProduct).map(r => Math.abs(r.profit)), 1) : 1

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 sm:p-5">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center shrink-0">
          <TrendingUp size={17} className="text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Profit Tracker</h2>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Revenue, cost &amp; profit by date range</p>
        </div>
      </div>

      {/* Date pickers */}
      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <div className="flex-1">
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">From</label>
          <input type="date" value={from} max={to} onChange={e => setFrom(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400 transition-all" />
        </div>
        <div className="flex-1">
          <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">To</label>
          <input type="date" value={to} min={from} onChange={e => setTo(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-800 dark:text-white text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400 transition-all" />
        </div>
      </div>

      {results === null ? (
        <p className="text-center text-sm text-gray-400 py-6">Select a valid date range.</p>
      ) : !hasData ? (
        <div className="py-6 text-center">
          <Search size={28} className="mx-auto mb-2 text-gray-300 dark:text-gray-600" />
          <p className="text-sm font-medium text-gray-400 dark:text-gray-500">No pricing data in this range</p>
          <p className="text-xs text-gray-300 dark:text-gray-600 mt-1">Add amount paid &amp; cost when creating customers</p>
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="flex gap-2 mb-4">
            <SummaryCard icon={DollarSign} label="Revenue" value={results.totalRevenue.toFixed(2)}
              colorClass="text-blue-600 dark:text-blue-400" bgClass="bg-blue-50 dark:bg-blue-900/20" />
            <SummaryCard icon={TrendingDown} label="Cost" value={results.totalCost.toFixed(2)}
              colorClass="text-orange-600 dark:text-orange-400" bgClass="bg-orange-50 dark:bg-orange-900/20" />
            <SummaryCard
              icon={results.totalProfit >= 0 ? TrendingUp : TrendingDown}
              label="Profit"
              value={results.totalProfit.toFixed(2)}
              colorClass={results.totalProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}
              bgClass={results.totalProfit >= 0 ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-red-50 dark:bg-red-900/20'}
            />
          </div>

          {/* Per-product rows */}
          <div className="space-y-2">
            {PRODUCTS.map(p => {
              const r = results.byProduct[p]
              if (r.count === 0) return null
              const pct = Math.round((Math.abs(r.profit) / maxProfit) * 100)
              const isPos = r.profit >= 0
              const colors = PRODUCT_COLORS[p]
              const cfg = PRODUCT_CONFIG[p]
              return (
                <div key={p} className={`rounded-xl p-3 ${colors.light}`}>
                  <div className="flex items-center justify-between mb-1.5 flex-wrap gap-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${cfg?.color || 'bg-gray-100 text-gray-600'}`}>{p}</span>
                      <span className="text-xs text-gray-400 dark:text-gray-500">{r.count} sale{r.count !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-blue-600 dark:text-blue-400">₱{r.revenue.toFixed(2)}</span>
                      <span className="text-orange-500 dark:text-orange-400">-₱{r.cost.toFixed(2)}</span>
                      <span className={`font-bold ${isPos ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                        = ₱{r.profit.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full bg-black/10 dark:bg-black/20 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${isPos ? colors.bar : 'bg-red-400'}`}
                      style={{ width: r.count === 0 ? '0%' : `${Math.max(pct, 4)}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
