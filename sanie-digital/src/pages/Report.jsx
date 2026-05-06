import React, { useState, useRef } from 'react'
import { Send, X, CheckCircle, ImagePlus } from 'lucide-react'

const BOT_TOKEN = '8601574598:AAF3s0cI05r87na2mOOLPCY8EMq2Ucctprk'
const CHAT_ID = '7768332520'

const PRODUCTS = [
  { id: 'Grok', label: 'Grok' },
  { id: 'CapCut', label: 'CapCut' },
  { id: 'ChatGPT', label: 'ChatGPT' },
]

export default function Report() {
  const [form, setForm] = useState({ platform: 'Discord', product: 'Grok', duration: '', customDuration: '', email: '', message: '' })
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(null)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const fileRef = useRef()

  function set(field) {
    return e => setForm(f => ({ ...f, [field]: e.target.value }))
  }

  function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { setError('Please upload an image file.'); return }
    if (file.size > 10 * 1024 * 1024) { setError('Image must be under 10MB.'); return }
    setError('')
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  function removeImage() {
    setImage(null)
    setPreview(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.product) { setError('Please select a product.'); return }
    if (!form.duration) { setError('Please select a duration.'); return }
    if (form.duration === 'Other' && !form.customDuration.trim()) { setError('Please enter your subscription duration.'); return }
    if (!form.email.trim()) { setError('Product email is required.'); return }
    if (!image) { setError('Please attach a screenshot as proof.'); return }
    setError('')
    setStatus('sending')

    try {
      const caption = [
        `🔔 *New Warranty Report*`,
        `🗓 *Date:* ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`,
        '',
        `📦 *Product:* ${form.product}`,
        `🖥 *Platform:* ${form.platform}`,
        `📧 *Product Email:* ${form.email}`,
        `📅 *Duration:* ${form.duration === 'Other' ? form.customDuration : form.duration}`,
        form.message ? `📝 *Message:* ${form.message}` : null,
      ].filter(Boolean).join('\n')

      const fd = new FormData()
      fd.append('chat_id', CHAT_ID)
      fd.append('photo', image)
      fd.append('caption', caption)
      fd.append('parse_mode', 'Markdown')

      const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
        method: 'POST',
        body: fd
      })

      const data = await res.json()
      if (!data.ok) throw new Error(data.description || 'Telegram error')
      setStatus('success')
    } catch (err) {
      setError(err.message || 'Failed to send. Check your connection and try again.')
      setStatus('idle')
    }
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="bg-gray-900 rounded-2xl shadow-xl border border-gray-800 p-10 text-center max-w-sm w-full">
          <div className="w-16 h-16 bg-emerald-900/50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-emerald-400" />
          </div>
          <h2 className="text-lg font-bold text-white mb-2">Report Sent!</h2>
          <p className="text-sm text-gray-400 mb-6">
            Your warranty report has been submitted. The seller will review it on Telegram shortly.
          </p>
          <button
            onClick={() => {
              setStatus('idle')
              setForm({ platform: 'Discord', product: 'Grok', duration: '', customDuration: '', email: '', message: '' })
              setImage(null)
              setPreview(null)
            }}
            className="w-full px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-colors"
          >
            Submit Another Report
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <header className="bg-gray-900 border-b border-gray-800 shadow-sm">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="2" width="5" height="5" rx="1.5" fill="white" />
                <rect x="9" y="2" width="5" height="5" rx="1.5" fill="white" opacity="0.6" />
                <rect x="2" y="9" width="5" height="5" rx="1.5" fill="white" opacity="0.6" />
                <rect x="9" y="9" width="5" height="5" rx="1.5" fill="white" />
              </svg>
            </div>
            <div>
              <span className="font-bold text-white text-base">Sanie Digital</span>
              <span className="ml-2 text-xs text-gray-500">Warranty Report</span>
            </div>
          </div>
          <a href="/" className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            <span className="hidden sm:inline">Back to Shop</span>
          </a>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-8">
        <div className="bg-gray-900 rounded-2xl border border-gray-800 shadow-sm p-4 mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <p className="text-sm text-gray-400 font-medium">Need help? Contact the seller:</p>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <a href="https://t.me/Shanzhie" target="_blank" rel="noopener noreferrer"
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-900/40 border border-sky-800/60 text-sky-400 text-xs font-medium hover:bg-sky-900/60 transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.248-2.04 9.62c-.152.67-.548.835-1.112.52l-3.08-2.27-1.485 1.43c-.164.164-.302.302-.618.302l.22-3.123 5.678-5.128c.247-.22-.054-.342-.383-.122L7.46 14.617l-3.023-.944c-.657-.205-.67-.657.137-.973l11.83-4.561c.547-.198 1.025.133.848.963l.31-.854z"/></svg>
              Telegram
            </a>
            <a href="https://discord.com/users/shan7156" target="_blank" rel="noopener noreferrer"
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-900/40 border border-indigo-800/60 text-indigo-400 text-xs font-medium hover:bg-indigo-900/60 transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.015.043.031.053a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>
              Discord
            </a>
          </div>
        </div>

        <div className="bg-gray-900 rounded-2xl border border-gray-800 shadow-sm p-6">
          <h2 className="text-base font-semibold text-white mb-1">Submit Proof of Log in</h2>
          <p className="text-sm text-gray-400 mb-6">
            Submit your login proof within 24 hours to validate your warranty. Late submissions will result in a voided warranty—no exceptions.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Platform */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Platform</label>
              <div className="flex gap-2">
                {['Discord', 'Telegram'].map(p => (
                  <button key={p} type="button"
                    onClick={() => setForm(f => ({ ...f, platform: p }))}
                    className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                      form.platform === p
                        ? p === 'Discord'
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'bg-sky-500 border-sky-500 text-white'
                        : 'border-gray-700 text-gray-400 hover:border-gray-600 bg-gray-800'
                    }`}
                  >
                    {p === 'Discord' ? '🎮 Discord' : '✈️ Telegram'}
                  </button>
                ))}
              </div>
            </div>

            {/* Product */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Product *</label>
              <select
                value={form.product}
                onChange={set('product')}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-gray-200 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
              >
                {PRODUCTS.map(p => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>

            {/* Duration */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Duration Purchased *</label>
              <select
                value={form.duration}
                onChange={set('duration')}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-gray-200 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
              >
                <option value="">Select duration...</option>
                <option value="35 Days">35 Days</option>
                <option value="1 Month">1 Month</option>
                <option value="1 Year">1 Year</option>
                <option value="Other">Other (specify)</option>
              </select>
              {form.duration === 'Other' && (
                <input
                  type="text"
                  value={form.customDuration}
                  onChange={set('customDuration')}
                  placeholder="e.g. 2 weeks, 90 days..."
                  className="mt-2 w-full px-3 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-gray-200 placeholder-gray-600 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
                />
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Product Account Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={set('email')}
                placeholder="e.g. account@gmail.com"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-gray-200 placeholder-gray-600 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
              />
            </div>

            {/* Screenshot */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Proof of Login (Screenshot) *</label>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
              {!preview ? (
                <button type="button" onClick={() => fileRef.current?.click()}
                  className="w-full border-2 border-dashed border-gray-700 rounded-xl py-8 flex flex-col items-center gap-2 text-gray-500 hover:border-indigo-600 hover:bg-indigo-950/30 transition-all">
                  <ImagePlus size={24} className="text-gray-600" />
                  <span className="text-sm font-medium">Click to upload screenshot</span>
                  <span className="text-xs text-gray-600">PNG, JPG, WEBP up to 10MB</span>
                </button>
              ) : (
                <div className="relative rounded-xl overflow-hidden border border-gray-700">
                  <img src={preview} alt="Preview" className="w-full max-h-48 object-cover" />
                  <button type="button" onClick={removeImage}
                    className="absolute top-2 right-2 w-7 h-7 bg-black/70 hover:bg-black/90 rounded-full flex items-center justify-center text-white transition-colors">
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>

            {/* Message */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Additional Message <span className="text-gray-600 font-normal">(optional)</span>
              </label>
              <textarea
                value={form.message}
                onChange={set('message')}
                placeholder="Describe the issue..."
                rows={3}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-700 bg-gray-800 text-gray-200 placeholder-gray-600 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all resize-none"
              />
            </div>

            {error && (
              <div className="px-3 py-2.5 rounded-xl bg-red-950/50 border border-red-900 text-sm text-red-400">
                {error}
              </div>
            )}

            <button type="submit" disabled={status === 'sending'}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl text-sm font-medium transition-colors shadow-sm">
              {status === 'sending' ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Sending...
                </>
              ) : (
                <>
                  <Send size={15} />
                  Send Warranty Report
                </>
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
