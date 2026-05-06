import React, { useState } from 'react'
import { useReports } from '../hooks/useReports'

function ReplyForm({ r, updateStatus }) {
  const [replyEmail, setReplyEmail]       = useState(r.reply_email    || '')
  const [replyPassword, setReplyPassword] = useState(r.reply_password || '')
  const [replyNote, setReplyNote]         = useState(r.reply_note     || '')
  const [saving, setSaving]               = useState(false)
  const [saved, setSaved]                 = useState(false)
  const [saveError, setSaveError]         = useState('')

  async function handleSave(newStatus) {
    setSaving(true)
    setSaveError('')
    const result = await updateStatus(r.id, newStatus, {
      reply_email:    replyEmail.trim(),
      reply_password: replyPassword.trim(),
      reply_note:     replyNote.trim(),
    })
    setSaving(false)
    if (result?.error) {
      setSaveError(result.error)
    } else {
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    }
  }

  return (
    <div className="space-y-4">

      {/* Reply inputs */}
      <div>
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Reply to Customer</p>
        <div className="space-y-2">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">New Email</label>
            <input
              type="text"
              value={replyEmail}
              onChange={e => setReplyEmail(e.target.value)}
              placeholder="e.g. customer@gmail.com"
              className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">New Password</label>
            <input
              type="text"
              value={replyPassword}
              onChange={e => setReplyPassword(e.target.value)}
              placeholder="e.g. Pass@1234"
              className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Notes / Message</label>
            <textarea
              value={replyNote}
              onChange={e => setReplyNote(e.target.value)}
              rows={3}
              placeholder="Write a message to the customer…"
              className="w-full px-3 py-2 rounded-xl text-xs bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:border-indigo-500 transition resize-none"
            />
          </div>
        </div>

        {/* Send Reply button — saves reply without changing status */}
        <button
          onClick={() => handleSave(r.status)}
          disabled={saving || (!replyEmail.trim() && !replyPassword.trim() && !replyNote.trim())}
          className="mt-2 w-full px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white transition"
        >
          {saving ? 'Sending…' : '📤 Send Reply'}
        </button>

        {saved     && <p className="text-xs text-green-500 mt-2">✓ Reply sent successfully</p>}
        {saveError && <p className="text-xs text-red-400 mt-2">✗ {saveError}</p>}
      </div>

      {/* Status buttons — also saves current reply fields */}
      <div>
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Update Status</p>
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'pending',     label: '🕐 Pending',     cls: 'border-yellow-400/50 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-50 dark:hover:bg-yellow-900/20' },
            { key: 'in_progress', label: '🔄 In Progress', cls: 'border-blue-400/50 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20' },
            { key: 'solved',      label: '✅ Solved',      cls: 'border-green-400/50 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20' },
          ].map(s => (
            <button
              key={s.key}
              onClick={() => handleSave(s.key)}
              disabled={saving}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all disabled:opacity-40 disabled:cursor-not-allowed ${s.cls} ${r.status === s.key ? 'ring-2 ring-current ring-offset-1 dark:ring-offset-gray-900' : ''}`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-600 mt-1.5">Clicking a status button also saves your reply above.</p>
      </div>

      {/* Preview existing reply */}
      {(r.reply_email || r.reply_password || r.reply_note) && (
        <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-500/30 rounded-xl p-3 space-y-1.5">
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1">Currently Visible to Customer</p>
          {r.reply_email    && <p className="text-xs text-gray-600 dark:text-gray-300">📧 <span className="font-mono">{r.reply_email}</span></p>}
          {r.reply_password && <p className="text-xs text-gray-600 dark:text-gray-300">🔑 <span className="font-mono">{r.reply_password}</span></p>}
          {r.reply_note     && <p className="text-xs text-gray-600 dark:text-gray-300">💬 {r.reply_note}</p>}
        </div>
      )}
    </div>
  )
}

const STATUS_STYLES = {
  pending:     { label: 'Pending',     bg: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' },
  in_progress: { label: 'In Progress', bg: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
  solved:      { label: 'Solved',      bg: 'bg-green-500/10 text-green-400 border-green-500/30' },
}

function formatDate(str) {
  if (!str) return '—'
  return new Date(str).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })
}

export default function ReportsPanel() {
  const { reports, loading, updateStatus, refresh } = useReports()
  const [refreshing, setRefreshing] = useState(false)
  const [expandedId, setExpandedId] = useState(null)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const statusFiltered = filter === 'all' ? reports : reports.filter(r => r.status === filter)

  const filtered = search.trim()
    ? statusFiltered.filter(r =>
        r.ticket_id?.toLowerCase().includes(search.trim().toLowerCase()) ||
        r.username?.toLowerCase().includes(search.trim().toLowerCase()) ||
        r.email?.toLowerCase().includes(search.trim().toLowerCase())
      )
    : statusFiltered

  const counts = {
    all: reports.length,
    pending: reports.filter(r => r.status === 'pending').length,
    in_progress: reports.filter(r => r.status === 'in_progress').length,
    solved: reports.filter(r => r.status === 'solved').length,
  }

  if (loading) return (
    <div className="flex items-center justify-center py-16">
      <div className="w-8 h-8 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
    </div>
  )

  async function handleRefresh() {
    setRefreshing(true)
    await refresh()
    setRefreshing(false)
  }

  return (
    <div className="space-y-4">
      {/* Header with refresh */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Customer Reports</p>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 disabled:opacity-50 transition"
        >
          <svg className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {/* Search bar */}
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          value={search}
          onChange={e => {
            setSearch(e.target.value)
            if (e.target.value.trim()) {
              const match = reports.find(r =>
                r.ticket_id?.toLowerCase() === e.target.value.trim().toLowerCase()
              )
              if (match) setExpandedId(match.id)
            }
          }}
          placeholder="Search by ticket ID, username or email…"
          className="w-full pl-9 pr-9 py-2.5 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-800 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {/* Status filter tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all',         label: 'All',         color: 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300' },
          { key: 'pending',     label: 'Pending',     color: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400' },
          { key: 'in_progress', label: 'In Progress', color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' },
          { key: 'solved',      label: 'Solved',      color: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all flex items-center gap-1.5 ${
              filter === tab.key
                ? tab.color + ' border-current'
                : 'bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:border-gray-300'
            }`}
          >
            {tab.label}
            <span className="bg-black/10 dark:bg-white/10 rounded-md px-1.5 py-0.5 text-xs font-semibold">
              {counts[tab.key]}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400 dark:text-gray-500">
          <div className="w-12 h-12 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-3">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <p className="text-sm font-medium">{search ? `No results for "${search}"` : 'No reports found'}</p>
          {search && (
            <button onClick={() => setSearch('')} className="mt-2 text-xs text-indigo-400 hover:text-indigo-300 underline underline-offset-2">
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(r => {
            const st = STATUS_STYLES[r.status] || STATUS_STYLES.pending
            const isExpanded = expandedId === r.id
            const isHighlighted = search.trim() && r.ticket_id?.toLowerCase().includes(search.trim().toLowerCase())
            return (
              <div
                key={r.id}
                className={`bg-white dark:bg-gray-800 rounded-2xl border shadow-sm overflow-hidden transition-all ${
                  isHighlighted
                    ? 'border-indigo-400/60 ring-2 ring-indigo-500/20'
                    : 'border-gray-100 dark:border-gray-700'
                }`}
              >
                <div
                  className="p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
                  onClick={() => setExpandedId(isExpanded ? null : r.id)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded-lg shrink-0">
                        {r.ticket_id}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {r.username}
                          <span className="ml-1.5 text-xs text-gray-400 font-normal">({r.platform})</span>
                        </p>
                        {r.product && (
                          <span className="inline-block text-xs font-medium bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded-md">{r.product}</span>
                        )}
                        {r.email && (
                          <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{r.email}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-xs font-medium px-2.5 py-1 rounded-lg border ${st.bg}`}>
                        {st.label}
                      </span>
                      {r.customer_id && (
                        <span className="text-xs bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-1 rounded-lg font-medium">
                          ⚠ Flagged
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 line-clamp-1">{r.message}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-600 mt-1">{formatDate(r.created_at)}</p>
                </div>

                {isExpanded && (
                  <div className="border-t border-gray-100 dark:border-gray-700 p-4 bg-gray-50 dark:bg-gray-900/40 space-y-4">
                    <div>
                      <p className="text-xs font-medium text-gray-400 mb-1">Full Message</p>
                      <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{r.message}</p>
                    </div>
                    {r.resolved_at && (
                      <p className="text-xs text-gray-400">Resolved: {formatDate(r.resolved_at)}</p>
                    )}
                    <ReplyForm key={r.id} r={r} updateStatus={updateStatus} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
