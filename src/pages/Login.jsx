import React, { useState } from 'react'
import { Lock, Eye, EyeOff } from 'lucide-react'

const ADMIN_PASSWORD = 'S09751148578'

export default function Login({ onLogin }) {
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState(false)
  const [shaking, setShaking] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    if (pw === ADMIN_PASSWORD) {
      sessionStorage.setItem('subtrack_auth', '1')
      onLogin()
    } else {
      setError(true)
      setPw('')
      setShaking(true)
      setTimeout(() => setShaking(false), 500)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/30 dark:from-gray-950 dark:to-gray-900 flex items-center justify-center p-4">
      <div className={`bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 p-8 w-full max-w-sm animate-slide-in ${shaking ? 'animate-[shake_0.4s_ease]' : ''}`}>
        <div className="flex flex-col items-center mb-7">
          <div className="w-14 h-14 rounded-2xl bg-indigo-600 flex items-center justify-center mb-4">
            <svg width="22" height="22" viewBox="0 0 16 16" fill="none">
              <rect x="2" y="2" width="5" height="5" rx="1.5" fill="white" />
              <rect x="9" y="2" width="5" height="5" rx="1.5" fill="white" opacity="0.6" />
              <rect x="2" y="9" width="5" height="5" rx="1.5" fill="white" opacity="0.6" />
              <rect x="9" y="9" width="5" height="5" rx="1.5" fill="white" />
            </svg>
          </div>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Admin Access</h1>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Sanie Digital Dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
            <div className="relative">
              <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={show ? 'text' : 'password'}
                value={pw}
                onChange={e => { setPw(e.target.value); setError(false) }}
                placeholder="Enter admin password"
                autoFocus
                className={`w-full pl-9 pr-10 py-2.5 rounded-xl border text-sm outline-none transition-all focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 dark:bg-gray-700 dark:text-white dark:placeholder-gray-500 ${error ? 'border-red-400 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 dark:border-gray-600 bg-gray-50'}`}
              />
              <button type="button" onClick={() => setShow(s => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                {show ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            {error && <p className="text-xs text-red-500 mt-1">Incorrect password. Try again.</p>}
          </div>

          <button type="submit"
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-colors shadow-sm">
            Enter Dashboard
          </button>
        </form>
      </div>
    </div>
  )
}
