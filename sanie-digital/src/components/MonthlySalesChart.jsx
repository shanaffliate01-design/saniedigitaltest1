import React, { useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts'
import { format, subMonths, startOfMonth, parseISO, isValid } from 'date-fns'
import { PRODUCTS } from '../utils/status'

const PRODUCT_COLORS = {
  Grok: '#7c3aed',
  CapCut: '#0284c7',
  ChatGPT: '#0d9488'
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null
  const total = payload.reduce((s, p) => s + (p.value || 0), 0)
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-lg p-3 text-xs min-w-[120px]">
      <p className="font-semibold text-gray-700 dark:text-gray-200 mb-2">{label}</p>
      {payload.map(p => p.value > 0 && (
        <div key={p.name} className="flex items-center justify-between gap-4 mb-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.fill }} />
            <span className="text-gray-500 dark:text-gray-400">{p.name}</span>
          </div>
          <span className="font-medium text-gray-800 dark:text-gray-200">{p.value}</span>
        </div>
      ))}
      <div className="border-t border-gray-100 dark:border-gray-700 mt-2 pt-2 flex justify-between">
        <span className="text-gray-400 dark:text-gray-500">Total</span>
        <span className="font-semibold text-gray-800 dark:text-gray-200">{total}</span>
      </div>
    </div>
  )
}

export default function MonthlySalesChart({ customers }) {
  const data = useMemo(() => {
    const months = Array.from({ length: 6 }, (_, i) => {
      const d = subMonths(new Date(), 5 - i)
      return {
        key: format(startOfMonth(d), 'yyyy-MM'),
        label: format(d, 'MMM'),
        fullLabel: format(d, 'MMM yyyy'),
        ...Object.fromEntries(PRODUCTS.map(p => [p, 0]))
      }
    })

    customers.forEach(c => {
      const raw = c.purchaseDate || c.createdAt
      if (!raw) return
      const date = parseISO(raw)
      if (!isValid(date)) return
      const key = format(startOfMonth(date), 'yyyy-MM')
      const month = months.find(m => m.key === key)
      if (month && c.product && month[c.product] !== undefined) {
        month[c.product]++
      }
    })

    return months
  }, [customers])

  const hasData = data.some(d => PRODUCTS.some(p => d[p] > 0))
  const totalSales = data.reduce((s, d) => s + PRODUCTS.reduce((ps, p) => ps + d[p], 0), 0)

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 sm:p-6 overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">Monthly Sales</h2>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
            Last 6 months · <span className="font-medium text-gray-600 dark:text-gray-300">{totalSales} total sold</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          {PRODUCTS.map(p => (
            <div key={p} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: PRODUCT_COLORS[p] }} />
              <span className="text-xs text-gray-500 dark:text-gray-400">{p}</span>
            </div>
          ))}
        </div>
      </div>

      {!hasData ? (
        <div className="h-44 flex flex-col items-center justify-center text-gray-400">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none" className="mb-3 opacity-30">
            <rect x="4" y="20" width="6" height="12" rx="2" fill="#6366f1"/>
            <rect x="15" y="12" width="6" height="20" rx="2" fill="#6366f1"/>
            <rect x="26" y="6" width="6" height="26" rx="2" fill="#6366f1"/>
          </svg>
          <p className="text-sm font-medium text-gray-400 dark:text-gray-500">No sales data yet</p>
          <p className="text-xs text-gray-300 dark:text-gray-600 mt-1">Add customers to see your monthly chart</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} barCategoryGap="28%" barGap={2} margin={{ left: -10, right: 4, top: 4, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: '#9ca3af' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#9ca3af' }}
              axisLine={false}
              tickLine={false}
              allowDecimals={false}
              width={20}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(99,102,241,0.05)', radius: 4 }} />
            {PRODUCTS.map(p => (
              <Bar key={p} dataKey={p} fill={PRODUCT_COLORS[p]} radius={[3, 3, 0, 0]} maxBarSize={28} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
