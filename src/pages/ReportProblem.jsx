import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useReports } from '../hooks/useReports'

const BOT_TOKEN = '8601574598:AAF3s0cI05r87na2mOOLPCY8EMq2Ucctprk'
const CHAT_ID = '7768332520'
const COOLDOWN_MS = 2 * 60 * 60 * 1000

function getCooldownKey(username, product) {
  return `report_cooldown_${username.trim().toLowerCase()}_${(product || '').toLowerCase()}`
}

function getTimeLeft(username, product) {
  if (!username.trim()) return 0
  const stored = localStorage.getItem(getCooldownKey(username, product))
  if (!stored) return 0
  const elapsed = Date.now() - parseInt(stored, 10)
  return Math.max(0, COOLDOWN_MS - elapsed)
}

function formatCountdown(ms) {
  const totalSeconds = Math.floor(ms / 1000)
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function formatDate(str) {
  if (!str) return ''
  return new Date(str).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' })
}
function getSeenUpdateKey(ticketId) {
  return `seen_support_update_${ticketId}`
}

function getTicketUpdateStamp(ticket) {
  return ticket?.support_updated_at || ticket?.resolved_at || ticket?.updated_at || ticket?.created_at || ''
}

function ticketHasSupportContent(ticket) {
  return Boolean(
    ticket?.reply_email ||
    ticket?.reply_password ||
    ticket?.reply_note ||
    ticket?.status === 'in_progress' ||
    ticket?.status === 'solved'
  )
}

function isNewSupportUpdate(ticket) {
  if (!ticket || !ticketHasSupportContent(ticket)) return false

  const updateStamp = getTicketUpdateStamp(ticket)
  const seenStamp = localStorage.getItem(getSeenUpdateKey(ticket.ticket_id))

  return updateStamp && seenStamp !== updateStamp
}

function markSupportUpdateSeen(ticket) {
  if (!ticket) return

  const updateStamp = getTicketUpdateStamp(ticket)
  if (updateStamp) {
    localStorage.setItem(getSeenUpdateKey(ticket.ticket_id), updateStamp)
  }
}
const STATUS_INFO = {
  pending:     { label: 'Pending',     color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' },
  in_progress: { label: 'In Progress', color: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
  solved:      { label: 'Solved',      color: 'bg-green-500/10 text-green-400 border-green-500/30' },
}

export default function ReportProblem() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const { createReport, fetchByEmail, fetchByTicketId } = useReports()

  const [activeTab, setActiveTab] = useState('report')
  const [checkMode, setCheckMode] = useState('ticket')
  const [ticketInput, setTicketInput] = useState('')
  const [checkedTicket, setCheckedTicket] = useState(null)
  const [hasNewUpdate, setHasNewUpdate] = useState(false)
  const [showTicketDetails, setShowTicketDetails] = useState(false)
  const [checkStatus, setCheckStatus] = useState('idle')
  const [emailLookup, setEmailLookup] = useState('')
  const [emailResults, setEmailResults] = useState([])
  const [emailLookupStatus, setEmailLookupStatus] = useState('idle')

  const [platform, setPlatform] = useState('Telegram')
  const [product, setProduct] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [screenshot, setScreenshot] = useState(null)
  const [screenshotPreview, setScreenshotPreview] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [status, setStatus] = useState('idle')
  const [timeLeft, setTimeLeft] = useState(0)
  const [errorMsg, setErrorMsg] = useState('')
  const [createdTicket, setCreatedTicket] = useState(null)
  const [previousReports, setPreviousReports] = useState([])
  const [lookingUp, setLookingUp] = useState(false)

  useEffect(() => {
    let interval
    if (timeLeft > 0) {
      interval = setInterval(() => {
        const tl = getTimeLeft(username, product)
        setTimeLeft(tl)
        if (tl === 0) clearInterval(interval)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [timeLeft, username])

  useEffect(() => {
    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    if (!isValidEmail) { setPreviousReports([]); return }
    const timer = setTimeout(async () => {
      setLookingUp(true)
      const results = await fetchByEmail(email)
      setPreviousReports(results)
      setLookingUp(false)
    }, 600)
    return () => clearTimeout(timer)
  }, [email])

async function handleCheckTicket(e) {
  e.preventDefault()
  if (!ticketInput.trim()) return

  setCheckStatus('loading')
  setCheckedTicket(null)
  setHasNewUpdate(false)
  setShowTicketDetails(false)

  const result = await fetchByTicketId(ticketInput.trim())

  if (result) {
    const unread = isNewSupportUpdate(result)

    setCheckedTicket(result)
    setHasNewUpdate(unread)
    setCheckStatus('found')
  } else {
    setCheckedTicket(null)
    setHasNewUpdate(false)
    setShowTicketDetails(false)
    setCheckStatus('notfound')
  }
}

  async function handleEmailLookup(e) {
    e.preventDefault()
    if (!emailLookup.trim()) return
    setEmailLookupStatus('loading')
    setEmailResults([])
    const results = await fetchByEmail(emailLookup.trim())
    setEmailResults(results || [])
    setEmailLookupStatus(results && results.length > 0 ? 'found' : 'notfound')
  }

  function handleUsernameChange(e) {
    const val = e.target.value
    setUsername(val)
    setTimeLeft(getTimeLeft(val, product))
  }

  function handleFile(file) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Only image files are allowed.')
      return
    }
    setErrorMsg('')
    setScreenshot(file)
    setScreenshotPreview(URL.createObjectURL(file))
  }

  function handleFileInput(e) { handleFile(e.target.files[0]) }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  function removeScreenshot() {
    setScreenshot(null)
    setScreenshotPreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setErrorMsg('')

    const tl = getTimeLeft(username, product)
    if (tl > 0) { setTimeLeft(tl); return }

    if (!product) {
      setErrorMsg('Please select a product.')
      return
    }
    if (!username.trim() || !message.trim()) {
      setErrorMsg('Please fill in all fields.')
      return
    }

    setStatus('sending')

    const caption =
      `🔔 *New Problem Report*\n\n` +
      `📦 *Product:* ${product || 'Not specified'}\n` +
      `🖥 *Platform:* ${platform}\n` +
      `📧 *Email:* ${email.trim() || 'Not provided'}\n\n` +
      `📝 *Problem:*\n${message.trim()}`

    try {
      const ticket = await createReport({ username: username.trim(), platform, product, email, message: message.trim() })
      setCreatedTicket(ticket)

      // Send Telegram notification — non-blocking, failure won't break the report
      try {
        if (screenshot) {
          const fd = new FormData()
          fd.append('chat_id', CHAT_ID)
          fd.append('photo', screenshot)
          fd.append('caption', caption)
          fd.append('parse_mode', 'Markdown')
          await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, { method: 'POST', body: fd })
        } else {
          await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: CHAT_ID, text: caption, parse_mode: 'Markdown' }),
          })
        }
      } catch {
        // Telegram failed silently — report is still saved
      }

      localStorage.setItem(getCooldownKey(username, product), String(Date.now()))
      setStatus('success')
      setMessage('')
      setProduct('')
      setTimeLeft(0)
      removeScreenshot()
    } catch (err) {
      console.error('Report submission error:', err)
      setStatus('idle')
      setErrorMsg(err?.message === 'OPEN_REPORT_EXISTS' ? '' : (err?.message || 'Failed to send. Please try again.'))
    }
  }

  const blocked = timeLeft > 0

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      <header className="bg-gray-900/80 backdrop-blur border-b border-gray-800 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            Back to Shop
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="2" width="5" height="5" rx="1.5" fill="white" />
                <rect x="9" y="2" width="5" height="5" rx="1.5" fill="white" opacity="0.6" />
                <rect x="2" y="9" width="5" height="5" rx="1.5" fill="white" opacity="0.6" />
                <rect x="9" y="9" width="5" height="5" rx="1.5" fill="white" />
              </svg>
            </div>
            <span className="font-bold text-white">Sanie Digital</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-start justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 mb-4">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">Support</h1>
            <p className="text-gray-400 text-sm">Report an issue or check your ticket status.</p>
          </div>

          <div className="flex gap-1 bg-gray-900 border border-gray-800 rounded-xl p-1 mb-6">
            <button
              onClick={() => setActiveTab('report')}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'report'
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Report a Problem
            </button>
            <button
              onClick={() => setActiveTab('check')}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'check'
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Check Ticket
            </button>
          </div>

          {activeTab === 'check' ? (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">

              {/* Mode toggle */}
              <div className="flex gap-1 bg-gray-800 rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => { setCheckMode('ticket'); setCheckStatus('idle'); setCheckedTicket(null) }}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${checkMode === 'ticket' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'}`}
                >
                  Search by Ticket ID
                </button>
                <button
                  type="button"
                  onClick={() => { setCheckMode('email'); setEmailLookupStatus('idle'); setEmailResults([]) }}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${checkMode === 'email' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'}`}
                >
                  Forgot Ticket ID?
                </button>
              </div>

              {/* Ticket ID search */}
              {checkMode === 'ticket' && (
                <>
                  <form onSubmit={handleCheckTicket} className="flex gap-2">
                    <input
                      type="text"
                      value={ticketInput}
                      onChange={e => { setTicketInput(e.target.value.toUpperCase()); setCheckStatus('idle'); setCheckedTicket(null) }}
                      placeholder="e.g. SD-A3X9K"
                      className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors font-mono"
                    />
                    <button
                      type="submit"
                      disabled={checkStatus === 'loading' || !ticketInput.trim()}
                      className="px-4 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-sm font-medium transition-colors shrink-0"
                    >
                      {checkStatus === 'loading' ? <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Check'}
                    </button>
                  </form>

                  {checkStatus === 'notfound' && (
                    <div className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-4 text-center">
                      <p className="text-sm text-gray-400">No ticket found for <span className="font-mono text-white">{ticketInput}</span>.</p>
                      <p className="text-xs text-gray-600 mt-1">Double-check the ticket ID or use "Forgot Ticket ID?" to find it by email.</p>
                    </div>
                  )}

                  {checkStatus === 'found' && checkedTicket && (() => {
                    const st = STATUS_INFO[checkedTicket.status] || STATUS_INFO.pending
                  if (!showTicketDetails) {
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="font-mono text-lg font-bold text-indigo-400">
            {checkedTicket.ticket_id}
          </span>

          {hasNewUpdate && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[11px] font-bold text-white shadow-lg shadow-red-500/30">
              1
            </span>
          )}
        </div>

        <span className={`text-xs font-semibold px-3 py-1.5 rounded-xl border ${st.color}`}>
          {st.label}
        </span>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400">
        {checkedTicket.product && <span>📦 {checkedTicket.product}</span>}
        <span>📱 {checkedTicket.platform} · @{checkedTicket.username}</span>
        <span>📅 {formatDate(checkedTicket.created_at)}</span>
      </div>

     <button
  type="button"
  onClick={() => {
    setShowTicketDetails(true)
    markSupportUpdateSeen(checkedTicket)
    setHasNewUpdate(false)
  }}
  className="text-sm text-indigo-400 hover:text-indigo-300 underline underline-offset-2 transition-colors"
>
  View full details →
</button>
    </div>
  )
}
                    return (
                      <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 space-y-4">
                        {hasNewUpdate && (
  <div className="mb-4 rounded-2xl border border-indigo-400/40 bg-indigo-500/10 px-4 py-3">
    <div className="flex items-center gap-3">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/20 text-lg">
        🔔
      </div>

      <p className="text-sm font-semibold text-indigo-200">
        There is an update about your ticket
      </p>
    </div>
  </div>
)}
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono text-lg font-bold text-indigo-400">{checkedTicket.ticket_id}</span>
                          <span className={`text-xs font-semibold px-3 py-1.5 rounded-xl border ${st.color}`}>{st.label}</span>
                        </div>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-xs text-gray-400">
                            <span className="text-gray-600">Platform:</span>
                            <span className="text-white">{checkedTicket.platform} · @{checkedTicket.username}</span>
                          </div>
                          {checkedTicket.product && (
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                              <span className="text-gray-600">Product:</span>
                              <span className="text-white">{checkedTicket.product}</span>
                            </div>
                          )}
                          {checkedTicket.email && (
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                              <span className="text-gray-600">Email:</span>
                              <span className="text-white">{checkedTicket.email}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-xs text-gray-400">
                            <span className="text-gray-600">Submitted:</span>
                            <span className="text-white">{formatDate(checkedTicket.created_at)}</span>
                          </div>
                          {checkedTicket.resolved_at && (
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                              <span className="text-gray-600">Resolved:</span>
                              <span className="text-green-400">{formatDate(checkedTicket.resolved_at)}</span>
                            </div>
                          )}
                        </div>
                        <div className="border-t border-gray-700 pt-3">
                          <p className="text-xs text-gray-600 mb-1">Your message:</p>
                          <p className="text-sm text-gray-300 whitespace-pre-wrap">{checkedTicket.message}</p>
                        </div>
                        {checkedTicket.status === 'pending' && <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-3 py-2.5 text-xs text-yellow-300">Your report is in queue — we'll look into it shortly.</div>}
                        {checkedTicket.status === 'in_progress' && <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl px-3 py-2.5 text-xs text-blue-300">We're currently working on your issue. Stay tuned!</div>}
                        {checkedTicket.status === 'solved' && <div className="bg-green-500/10 border border-green-500/20 rounded-xl px-3 py-2.5 text-xs text-green-300">This issue has been resolved. Thank you for your patience!</div>}

                        {(checkedTicket.reply_email || checkedTicket.reply_password || checkedTicket.reply_note) && (
                          <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-xl p-4 space-y-3">
                            <p className="text-xs font-semibold text-indigo-400 flex items-center gap-1.5">
                              <span>💬</span> Message from Support
                            </p>
                            {checkedTicket.reply_email && (
                              <div className="space-y-0.5">
                                <p className="text-xs text-gray-500">New Email</p>
                                <p className="text-sm font-mono font-semibold text-white bg-gray-700/60 rounded-lg px-3 py-2 select-all">{checkedTicket.reply_email}</p>
                              </div>
                            )}
                            {checkedTicket.reply_password && (
                              <div className="space-y-0.5">
                                <p className="text-xs text-gray-500">New Password</p>
                                <p className="text-sm font-mono font-semibold text-white bg-gray-700/60 rounded-lg px-3 py-2 select-all">{checkedTicket.reply_password}</p>
                              </div>
                            )}
                            {checkedTicket.reply_note && (
                              <div className="space-y-0.5">
                                <p className="text-xs text-gray-500">Notes</p>
                                <p className="text-sm text-gray-200 whitespace-pre-wrap">{checkedTicket.reply_note}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })()}
                </>
              )}

              {/* Email lookup */}
              {checkMode === 'email' && (
                <>
                  <p className="text-xs text-gray-500">Enter the email you used when submitting your report to find your ticket IDs.</p>
                  <form onSubmit={handleEmailLookup} className="flex gap-2">
                    <input
                      type="email"
                      value={emailLookup}
                      onChange={e => { setEmailLookup(e.target.value); setEmailLookupStatus('idle'); setEmailResults([]) }}
                      placeholder="email@example.com"
                      className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                    <button
                      type="submit"
                      disabled={emailLookupStatus === 'loading' || !emailLookup.trim()}
                      className="px-4 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl text-sm font-medium transition-colors shrink-0"
                    >
                      {emailLookupStatus === 'loading' ? <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Find'}
                    </button>
                  </form>

                  {emailLookupStatus === 'notfound' && (
                    <div className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-4 text-center">
                      <p className="text-sm text-gray-400">No tickets found for <span className="text-white">{emailLookup}</span>.</p>
                      <p className="text-xs text-gray-600 mt-1">Make sure you entered the email used when submitting the report.</p>
                    </div>
                  )}

                  {emailLookupStatus === 'found' && emailResults.length > 0 && (
                    <div className="space-y-3">
                      <p className="text-xs text-gray-500">{emailResults.length} ticket{emailResults.length !== 1 ? 's' : ''} found for <span className="text-white">{emailLookup}</span>:</p>
                      {emailResults.map(r => {
                        const st = STATUS_INFO[r.status] || STATUS_INFO.pending
                      const unread = isNewSupportUpdate(r)
                        return (
                          <div key={r.id} className="bg-gray-800 border border-gray-700 rounded-xl p-4 space-y-2">
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-2">
    <span className="font-mono text-base font-bold text-indigo-400">
      {r.ticket_id}
    </span>

    {unread && (
      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[11px] font-bold text-white shadow-lg shadow-red-500/30">
        1
      </span>
    )}
  </div>
                              <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${st.color}`}>{st.label}</span>
                            </div>
                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400">
                              {r.product && <span>📦 {r.product}</span>}
                              <span>🖥 {r.platform} · @{r.username}</span>
                              <span>🗓 {formatDate(r.created_at)}</span>
                            </div>
                        <button
  type="button"
  onClick={() => {
    setCheckMode('ticket')
    setTicketInput(r.ticket_id)
    setCheckedTicket(r)
    setCheckStatus('found')
    setShowTicketDetails(true)

    markSupportUpdateSeen(r)
    setHasNewUpdate(false)
  }}
                              className="text-xs text-indigo-400 hover:text-indigo-300 underline underline-offset-2 transition-colors"
                            >
                              View full details →
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </>
              )}

            </div>
          ) : status === 'success' ? (
            <div className="bg-gray-900 border border-green-500/30 rounded-2xl p-8 text-center">
              <div className="w-12 h-12 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-4">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-white mb-1">Report Sent!</h2>
              <p className="text-gray-400 text-sm mb-5">We've received your message and will respond soon.</p>

              {createdTicket && (
                <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 mb-5 text-left">
                  <p className="text-xs text-gray-400 mb-1">Your Ticket ID</p>
                  <p className="font-mono text-xl font-bold text-indigo-400 mb-3">{createdTicket.ticket_id}</p>
                  <p className="text-xs text-gray-500">Save this ID to track your report status.</p>
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-xs font-medium px-2.5 py-1 rounded-lg border bg-yellow-500/10 text-yellow-400 border-yellow-500/30">
                      Pending
                    </span>
                    <span className="text-xs text-gray-500">— we'll update it shortly</span>
                  </div>
                </div>
              )}

              {timeLeft > 0 && (
                <p className="text-xs text-gray-500 mb-4">
                  Next report available in{' '}
                  <span className="text-yellow-400 font-mono font-medium">{formatCountdown(timeLeft)}</span>
                </p>
              )}
              <button
                onClick={() => navigate('/')}
                className="px-5 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-sm text-white transition-colors"
              >
                Back to Shop
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-5">

              {/* Platform */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2">Platform</label>
                <div className="flex gap-3">
                  {['Telegram', 'Discord'].map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPlatform(p)}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                        platform === p
                          ? p === 'Telegram'
                            ? 'bg-sky-500/20 border-sky-500/50 text-sky-300'
                            : 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300'
                          : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                      }`}
                    >
                      {p === 'Telegram' ? (
                        <span className="flex items-center justify-center gap-1.5">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.248-2.04 9.62c-.152.67-.548.835-1.112.52l-3.08-2.27-1.485 1.43c-.164.164-.302.302-.618.302l.22-3.123 5.678-5.128c.247-.22-.054-.342-.383-.122L7.46 14.617l-3.023-.944c-.657-.205-.67-.657.137-.973l11.83-4.561c.547-.198 1.025.133.848.963l.31-.854z"/></svg>
                          Telegram
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-1.5">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.015.043.031.053a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>
                          Discord
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Product */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2">
                  Product <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: 'SuperGrok', icon: '⚡', color: product === 'SuperGrok' ? 'bg-violet-500/20 border-violet-500/50 text-violet-300' : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600' },
                    { key: 'CapCut',    icon: '🎬', color: product === 'CapCut'    ? 'bg-pink-500/20 border-pink-500/50 text-pink-300'     : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600' },
                    { key: 'ChatGPT',  icon: '🤖', color: product === 'ChatGPT'  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600' },
                  ].map(p => (
                    <button
                      key={p.key}
                      type="button"
                      onClick={() => { setProduct(p.key); setTimeLeft(getTimeLeft(username, p.key)) }}
                      className={`py-2.5 rounded-xl text-sm font-medium border transition-all flex items-center justify-center gap-1.5 ${p.color}`}
                    >
                      <span>{p.icon}</span>
                      {p.key}
                    </button>
                  ))}
                </div>
              </div>

              {/* Username */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2">
                  Your {platform} Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={handleUsernameChange}
                  placeholder={platform === 'Telegram' ? '@username' : 'username#0000'}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  required
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2">
  Email of the Product <span className="text-red-400">*</span>
</label>
                <input
  type="email"
  value={email}
  onChange={e => setEmail(e.target.value)}
  placeholder="email@example.com"
  required
  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors"
/>

                {lookingUp && (
                  <p className="text-xs text-gray-500 mt-2 flex items-center gap-1.5">
                    <span className="inline-block w-3 h-3 border-2 border-gray-500 border-t-indigo-400 rounded-full animate-spin" />
                    Looking up previous reports…
                  </p>
                )}

                {!lookingUp && previousReports.length > 0 && (() => {
                  const openReport = previousReports.find(r => r.status === 'pending' || r.status === 'in_progress')
                  const closedReports = previousReports.filter(r => r.status === 'solved')
                  return (
                    <div className="mt-3 space-y-2">
                      {openReport && (
                        <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl px-3 py-3">
                          <div className="flex items-center gap-2 mb-1.5">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                              <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                            </svg>
                            <p className="text-xs font-semibold text-orange-400">
                              You already have an open report for this email
                              {openReport.product ? ` (${openReport.product})` : ''}.
                            </p>
                          </div>
                          <p className="text-xs text-gray-400 mb-2">You can only have 1 open report per email. Resolve your current ticket first.</p>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-indigo-400">{openReport.ticket_id}</span>
                            <span className={`text-xs font-medium px-2 py-1 rounded-lg border ${STATUS_INFO[openReport.status]?.color || STATUS_INFO.pending.color}`}>
                              {STATUS_INFO[openReport.status]?.label || 'Pending'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => { setActiveTab('check'); setTicketInput(openReport.ticket_id) }}
                            className="mt-2 text-xs text-indigo-400 hover:text-indigo-300 underline underline-offset-2 transition-colors"
                          >
                            View ticket status →
                          </button>
                        </div>
                      )}
                      {closedReports.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-xs font-medium text-gray-500">Past resolved reports:</p>
                          {closedReports.map(r => (
                            <div key={r.id} className="bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 flex items-center justify-between gap-3">
                              <div className="min-w-0">
                                <span className="font-mono text-xs font-bold text-indigo-400">{r.ticket_id}</span>
                                <p className="text-xs text-gray-600 mt-0.5">{formatDate(r.created_at)}</p>
                              </div>
                              <span className={`shrink-0 text-xs font-medium px-2 py-1 rounded-lg border ${STATUS_INFO[r.status]?.color}`}>
                                {STATUS_INFO[r.status]?.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                })()}

                {!lookingUp && email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && previousReports.length === 0 && (
                  <p className="text-xs text-gray-600 mt-2">No previous reports found for this email.</p>
                )}
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2">
                  Describe Your Problem
                </label>
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Tell us what went wrong…"
                  rows={4}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                  required
                />
              </div>

              {/* Screenshot upload */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-2">
                  Screenshot <span className="text-gray-600">(optional)</span>
                </label>

                {screenshotPreview ? (
                  <div className="relative rounded-xl overflow-hidden border border-gray-700 bg-gray-800">
                    <img src={screenshotPreview} alt="Screenshot preview" className="w-full max-h-48 object-contain" />
                    <button
                      type="button"
                      onClick={removeScreenshot}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-gray-900/80 border border-gray-600 flex items-center justify-center hover:bg-red-900/60 hover:border-red-600 transition-colors"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                    <div className="px-3 py-2 border-t border-gray-700 flex items-center gap-2">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                      <span className="text-xs text-gray-400 truncate">{screenshot?.name}</span>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={e => { e.preventDefault(); setDragging(true) }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={handleDrop}
                    className={`w-full rounded-xl border-2 border-dashed px-4 py-7 flex flex-col items-center gap-2 cursor-pointer transition-all ${
                      dragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-gray-700 bg-gray-800/50 hover:border-gray-500 hover:bg-gray-800'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-gray-700 flex items-center justify-center">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <polyline points="21 15 16 10 5 21" />
                      </svg>
                    </div>
                    <p className="text-sm text-gray-400 text-center">
                      <span className="text-indigo-400 font-medium">Click to upload</span> or drag & drop
                    </p>
                    <p className="text-xs text-gray-600">PNG, JPG, WEBP up to 10 MB</p>
                  </div>
                )}

                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileInput} className="hidden" />
              </div>

              {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}

              {blocked && (
                <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-4 py-3">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#facc15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                  </svg>
                  <p className="text-xs text-yellow-300">
                    You already reported a problem for <span className="font-semibold">{product}</span> recently. Next report in{' '}
                    <span className="font-mono font-semibold">{formatCountdown(timeLeft)}</span>
                  </p>
                </div>
              )}

              {(() => {
                const openReport = previousReports.find(r => r.status === 'pending' || r.status === 'in_progress')
                const hasOpenReport = !!email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !!openReport
                return (
                  <button
                    type="submit"
                    disabled={status === 'sending' || blocked || hasOpenReport}
                    className="w-full py-3 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    {status === 'sending' ? 'Sending…' : blocked ? 'Cooldown Active' : hasOpenReport ? 'Open Report Exists' : 'Submit Report'}
                  </button>
                )
              })()}
            </form>
          )}
        </div>
      </main>
    </div>
  )
}
