import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

const BOT_TOKEN = '8601574598:AAF3s0cI05r87na2mOOLPCY8EMq2Ucctprk'
const CHAT_ID = '7768332520'
const COOLDOWN_MS = 2 * 60 * 60 * 1000

function getCooldownKey(username) {
  return `report_cooldown_${username.trim().toLowerCase()}`
}

function getTimeLeft(username) {
  if (!username.trim()) return 0
  const stored = localStorage.getItem(getCooldownKey(username))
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

export default function ReportProblem() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const [platform, setPlatform] = useState('Telegram')
  const [username, setUsername] = useState('')
  const [message, setMessage] = useState('')
  const [screenshot, setScreenshot] = useState(null)
  const [screenshotPreview, setScreenshotPreview] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [status, setStatus] = useState('idle')
  const [timeLeft, setTimeLeft] = useState(0)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    let interval
    if (timeLeft > 0) {
      interval = setInterval(() => {
        const tl = getTimeLeft(username)
        setTimeLeft(tl)
        if (tl === 0) clearInterval(interval)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [timeLeft, username])

  function handleUsernameChange(e) {
    const val = e.target.value
    setUsername(val)
    setTimeLeft(getTimeLeft(val))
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

  function handleFileInput(e) {
    handleFile(e.target.files[0])
  }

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

    const tl = getTimeLeft(username)
    if (tl > 0) { setTimeLeft(tl); return }

    if (!username.trim() || !message.trim()) {
      setErrorMsg('Please fill in all fields.')
      return
    }

    setStatus('sending')

    const caption =
      `🔔 *New Problem Report*\n\n` +
      `🖥 *Platform:* ${platform}\n` +
      `👤 *Username:* ${username.trim()}\n\n` +
      `📝 *Problem:*\n${message.trim()}`

    try {
      if (screenshot) {
        const fd = new FormData()
        fd.append('chat_id', CHAT_ID)
        fd.append('photo', screenshot)
        fd.append('caption', caption)
        fd.append('parse_mode', 'Markdown')
        const res = await fetch(
          `https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`,
          { method: 'POST', body: fd }
        )
        if (!res.ok) throw new Error('Failed')
      } else {
        const res = await fetch(
          `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: CHAT_ID, text: caption, parse_mode: 'Markdown' }),
          }
        )
        if (!res.ok) throw new Error('Failed')
      }

      localStorage.setItem(getCooldownKey(username), String(Date.now()))
      setTimeLeft(COOLDOWN_MS)
      setStatus('success')
      setMessage('')
      removeScreenshot()
    } catch {
      setStatus('idle')
      setErrorMsg('Failed to send. Please try again.')
    }
  }

  const blocked = timeLeft > 0

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Header */}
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

      {/* Content */}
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
            <h1 className="text-2xl font-bold text-white mb-1">Report a Problem</h1>
            <p className="text-gray-400 text-sm">Describe your issue and we'll get back to you.</p>
          </div>

          {status === 'success' ? (
            <div className="bg-gray-900 border border-green-500/30 rounded-2xl p-8 text-center">
              <div className="w-12 h-12 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-4">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <h2 className="text-lg font-semibold text-white mb-1">Report Sent</h2>
              <p className="text-gray-400 text-sm mb-4">We've received your message and will respond soon.</p>
              {timeLeft > 0 && (
                <p className="text-xs text-gray-500">
                  Next report available in{' '}
                  <span className="text-yellow-400 font-mono font-medium">{formatCountdown(timeLeft)}</span>
                </p>
              )}
              <button
                onClick={() => navigate('/')}
                className="mt-5 px-5 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-sm text-white transition-colors"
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
                    <img
                      src={screenshotPreview}
                      alt="Screenshot preview"
                      className="w-full max-h-48 object-contain"
                    />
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
                      dragging
                        ? 'border-indigo-500 bg-indigo-500/10'
                        : 'border-gray-700 bg-gray-800/50 hover:border-gray-500 hover:bg-gray-800'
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

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInput}
                  className="hidden"
                />
              </div>

              {/* Error */}
              {errorMsg && (
                <p className="text-xs text-red-400">{errorMsg}</p>
              )}

              {/* Cooldown warning */}
              {blocked && (
                <div className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-4 py-3">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#facc15" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                  </svg>
                  <p className="text-xs text-yellow-300">
                    You can send another report in{' '}
                    <span className="font-mono font-semibold">{formatCountdown(timeLeft)}</span>
                  </p>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={status === 'sending' || blocked}
                className="w-full py-3 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {status === 'sending' ? 'Sending…' : blocked ? 'Cooldown Active' : 'Submit Report'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  )
}
