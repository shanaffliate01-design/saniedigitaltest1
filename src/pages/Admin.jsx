import React, { useState, useMemo } from 'react'
import { Users, CheckCircle, AlertTriangle, XCircle, Plus, Search, SlidersHorizontal, Moon, Sun, LogOut, FileText } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useSubscriptions } from '../hooks/useSubscriptions'
import { useReports } from '../hooks/useReports'
import { useTheme } from '../context/ThemeContext'
import { getStatus, PRODUCTS } from '../utils/status'
import StatCard from '../components/StatCard'
import CustomerCard from '../components/CustomerCard'
import CustomerModal from '../components/CustomerModal'
import DeleteModal from '../components/DeleteModal'
import MonthlySalesChart from '../components/MonthlySalesChart'
import RestockPanel from '../components/RestockPanel'
import SalesRangeReport from '../components/SalesRangeReport'
import ProfitTracker from '../components/ProfitTracker'
import CustomerViewModal from '../components/CustomerViewModal'
import ReportsPanel from '../components/ReportsPanel'
import Login from './Login'

const ALL = 'All'

export default function Admin() {
  const { customers, loading, addCustomer, updateCustomer, deleteCustomer } = useSubscriptions()
  const { reports } = useReports()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()

  const [authed, setAuthed] = useState(() => sessionStorage.getItem('subtrack_auth') === '1')
  const [activeTab, setActiveTab] = useState('customers')
  const [addOpen, setAddOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [viewTarget, setViewTarget] = useState(null)
  const [search, setSearch] = useState('')
  const [filterProduct, setFilterProduct] = useState(ALL)
  const [filterStatus, setFilterStatus] = useState(ALL)

  const customerReportStatus = useMemo(() => {
    const map = new Map()
    // Priority: pending > in_progress > solved
    const priority = { pending: 3, in_progress: 2, solved: 1 }
    reports.forEach(r => {
      if (!r.customer_id) return
      const existing = map.get(r.customer_id)
      if (!existing || (priority[r.status] || 0) > (priority[existing] || 0)) {
        map.set(r.customer_id, r.status)
      }
    })
    return map
  }, [reports])

  const stats = useMemo(() => {
    const active = customers.filter(c => getStatus(c.expiryDate) === 'active').length
    const expiring = customers.filter(c => getStatus(c.expiryDate) === 'expiring').length
    const expired = customers.filter(c => getStatus(c.expiryDate) === 'expired').length
    return { total: customers.length, active, expiring, expired }
  }, [customers])

  const filtered = useMemo(() => {
    return customers.filter(c => {
      const q = search.toLowerCase()
      const matchSearch = !search ||
        (c.username && c.username.toLowerCase().includes(q)) ||
        (c.email && c.email.toLowerCase().includes(q))
      const matchProduct = filterProduct === ALL || c.product === filterProduct
      const rStatus = customerReportStatus.get(c.id)
      const matchStatus = filterStatus === ALL ||
        (filterStatus === 'report_pending'     ? rStatus === 'pending' :
         filterStatus === 'report_in_progress' ? rStatus === 'in_progress' :
         filterStatus === 'report_solved'      ? rStatus === 'solved' :
         filterStatus === 'has_problem'        ? !!rStatus :
         getStatus(c.expiryDate) === filterStatus)
      return matchSearch && matchProduct && matchStatus
    })
  }, [customers, search, filterProduct, filterStatus])

  if (!authed) return <Login onLogin={() => setAuthed(true)} />

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-indigo-50/30 dark:from-gray-950 dark:to-gray-900">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
        <p className="text-sm text-gray-500 dark:text-gray-400">Loading customers…</p>
      </div>
    </div>
  )

  function handleLogout() {
    sessionStorage.removeItem('subtrack_auth')
    setAuthed(false)
  }

  function handleSave(form) {
    if (editTarget) updateCustomer(editTarget.id, form)
    else addCustomer(form)
  }

  function handleEdit(customer) {
    setEditTarget(customer)
    setAddOpen(true)
  }

  function handleDeleteConfirm() {
    if (deleteTarget) deleteCustomer(deleteTarget.id)
    setDeleteTarget(null)
  }

  function handleCloseModal() {
    setAddOpen(false)
    setEditTarget(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/30 dark:from-gray-950 dark:to-gray-900 transition-colors duration-300">
      <header className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="2" width="5" height="5" rx="1.5" fill="white" />
                <rect x="9" y="2" width="5" height="5" rx="1.5" fill="white" opacity="0.6" />
                <rect x="2" y="9" width="5" height="5" rx="1.5" fill="white" opacity="0.6" />
                <rect x="9" y="9" width="5" height="5" rx="1.5" fill="white" />
              </svg>
            </div>
            <div>
              <span className="font-bold text-gray-900 dark:text-white text-lg tracking-tight">Sanie Digital</span>
              <span className="ml-2 text-xs font-medium px-1.5 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400">Admin</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={toggle}
              className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-colors"
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 text-sm transition-colors"
              title="Log out">
              <LogOut size={15} />
              <span className="hidden sm:inline">Logout</span>
            </button>
            <button
              onClick={() => { setEditTarget(null); setAddOpen(true) }}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-colors shadow-sm shadow-indigo-200">
              <Plus size={16} />
              <span className="hidden sm:inline">Add Customer</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4">
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 w-fit">
          <button
            onClick={() => setActiveTab('customers')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'customers'
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <Users size={15} />
            Customers
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'reports'
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <FileText size={15} />
            Reports
            {reports.filter(r => r.status === 'pending').length > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full leading-none">
                {reports.filter(r => r.status === 'pending').length}
              </span>
            )}
          </button>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'reports' ? (
          <ReportsPanel />
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard label="Total Customers" value={stats.total} icon={Users}
                colorClass="bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400" />
              <StatCard label="Active" value={stats.active} icon={CheckCircle}
                colorClass="bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400" />
              <StatCard label="Expiring Soon" value={stats.expiring} icon={AlertTriangle}
                colorClass="bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400" subtext="Within 7 days" />
              <StatCard label="Expired" value={stats.expired} icon={XCircle}
                colorClass="bg-red-100 dark:bg-red-900/50 text-red-500 dark:text-red-400" />
            </div>

            <RestockPanel customers={customers} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <MonthlySalesChart customers={customers} />
              <SalesRangeReport customers={customers} />
            </div>
            <ProfitTracker customers={customers} />

            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-4 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search by username or email..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white dark:placeholder-gray-500 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all" />
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <SlidersHorizontal size={14} className="text-gray-400 dark:text-gray-500 shrink-0" />
                <select value={filterProduct} onChange={e => setFilterProduct(e.target.value)}
                  className="flex-1 min-w-[120px] px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all text-gray-700">
                  <option value={ALL}>All Products</option>
                  {PRODUCTS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                  className="flex-1 min-w-[120px] px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all text-gray-700">
                  <option value={ALL}>All Status</option>
                  <option value="active">Active</option>
                  <option value="expiring">Expiring Soon</option>
                  <option value="expired">Expired</option>
                  <option disabled>──── Reports ────</option>
                  <option value="has_problem">⚠ Has Any Report</option>
                  <option value="report_pending">🕐 Report Pending</option>
                  <option value="report_in_progress">🔄 Report In Progress</option>
                  <option value="report_solved">✅ Report Solved</option>
                </select>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-16 animate-fade-in">
                <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
                  <Users size={28} className="text-gray-300 dark:text-gray-600" />
                </div>
                <p className="text-gray-500 dark:text-gray-400 font-medium">
                  {customers.length === 0 ? 'No customers yet' : 'No results found'}
                </p>
                <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
                  {customers.length === 0 ? 'Add your first customer to get started' : 'Try adjusting your search or filters'}
                </p>
                {customers.length === 0 && (
                  <button onClick={() => setAddOpen(true)}
                    className="mt-5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-colors inline-flex items-center gap-2">
                    <Plus size={15} />
                    Add First Customer
                  </button>
                )}
              </div>
            ) : (
              <div>
                <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">
                  Showing {filtered.length} of {customers.length} customer{customers.length !== 1 ? 's' : ''}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filtered.map(c => (
                    <CustomerCard key={c.id} customer={c} onEdit={handleEdit} onDelete={setDeleteTarget} onView={setViewTarget} reportStatus={customerReportStatus.get(c.id)} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <CustomerModal open={addOpen} onClose={handleCloseModal} onSave={handleSave} initial={editTarget} />
      <DeleteModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDeleteConfirm}
        customerName={deleteTarget?.username ? `@${deleteTarget.username}` : 'this customer'} />
      <CustomerViewModal
        open={!!viewTarget}
        customer={viewTarget}
        onClose={() => setViewTarget(null)}
        onEdit={handleEdit}
      />
    </div>
  )
}
