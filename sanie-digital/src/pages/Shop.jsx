import React from 'react'
import { useNavigate } from 'react-router-dom'

const GrokLogo = () => (
  <img src="/logos/grok.png" alt="Grok" width="32" height="32" className="object-contain" />
)

const CapCutLogo = () => (
  <img src="/logos/capcut.jpg" alt="CapCut" width="32" height="32" className="object-contain rounded" />
)

const ChatGPTLogo = () => (
  <img src="/logos/chatgpt.jpg" alt="ChatGPT" width="32" height="32" className="object-contain rounded" />
)

const PRODUCTS = [
  {
    name: 'SuperGrok',
    description: "Access xAI's most powerful AI assistant. Unlimited queries, image generation, and advanced reasoning.",
    features: ['Unlimited AI queries', 'Image generation', 'Advanced reasoning', 'Priority access'],
    color: 'from-violet-600 to-purple-700',
    glow: 'shadow-violet-500/20',
    border: 'border-violet-500/30',
    badge: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
    Logo: GrokLogo,
    logoBg: 'bg-violet-600/30',
  },
  {
    name: 'CapCut',
    description: 'Professional video editing made easy. Create stunning content with AI-powered tools and effects.',
    features: ['AI video editing', 'Premium templates', 'No watermark', 'Cloud storage'],
    color: 'from-pink-600 to-rose-700',
    glow: 'shadow-pink-500/20',
    border: 'border-pink-500/30',
    badge: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
    Logo: CapCutLogo,
    logoBg: 'bg-pink-600/30',
  },
  {
    name: 'ChatGPT',
    description: "OpenAI's most capable model. Smarter answers, faster responses, and access to the latest features.",
    features: ['GPT-4o access', 'Unlimited messages', 'File & image uploads', 'Latest plugins'],
    color: 'from-emerald-600 to-teal-700',
    glow: 'shadow-emerald-500/20',
    border: 'border-emerald-500/30',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    Logo: ChatGPTLogo,
    logoBg: 'bg-emerald-600/30',
  },
]

export default function Shop() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="bg-gray-900/80 backdrop-blur border-b border-gray-800 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="2" width="5" height="5" rx="1.5" fill="white" />
                <rect x="9" y="2" width="5" height="5" rx="1.5" fill="white" opacity="0.6" />
                <rect x="2" y="9" width="5" height="5" rx="1.5" fill="white" opacity="0.6" />
                <rect x="9" y="9" width="5" height="5" rx="1.5" fill="white" />
              </svg>
            </div>
            <span className="font-bold text-white text-lg">Sanie Digital</span>
          </div>
          <button
            onClick={() => navigate('/report')}
            className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 border border-red-900/50 hover:border-red-700/60 px-3 py-1.5 rounded-lg transition-colors"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            Report a Problem
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-4 pt-16 pb-10 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium mb-6">
          ✦ Premium Digital Subscriptions
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
          Get Premium Access{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">at the Best Price</span>
        </h1>
        <p className="text-gray-400 text-sm sm:text-base max-w-lg mx-auto mb-8">
          Affordable subscriptions for the tools you love — all with warranty coverage and fast delivery.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a href="https://t.me/Shanzhie" target="_blank" rel="noopener noreferrer"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-medium transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.248-2.04 9.62c-.152.67-.548.835-1.112.52l-3.08-2.27-1.485 1.43c-.164.164-.302.302-.618.302l.22-3.123 5.678-5.128c.247-.22-.054-.342-.383-.122L7.46 14.617l-3.023-.944c-.657-.205-.67-.657.137-.973l11.83-4.561c.547-.198 1.025.133.848.963l.31-.854z"/></svg>
            Order on Telegram
          </a>
          <a href="https://discord.com/users/shan7156" target="_blank" rel="noopener noreferrer"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white text-sm font-medium transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.015.043.031.053a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>
            Order on Discord
          </a>
        </div>
      </section>

      {/* Products */}
      <section className="max-w-5xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRODUCTS.map(p => (
            <div key={p.name}
              className={`relative bg-gray-900 rounded-2xl border ${p.border} overflow-hidden flex flex-col shadow-xl ${p.glow}`}>
              <div className={`h-1.5 w-full bg-gradient-to-r ${p.color}`} />
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl ${p.logoBg} flex items-center justify-center`}>
                    <p.Logo />
                  </div>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${p.badge}`}>
                    Available
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{p.name}</h3>
                <p className="text-sm text-gray-400 mb-5 leading-relaxed">{p.description}</p>
                <ul className="space-y-2 mb-6 flex-1">
                  {p.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-300">
                      <span className="w-4 h-4 rounded-full bg-gray-700 flex items-center justify-center shrink-0">
                        <svg width="8" height="8" viewBox="0 0 12 12" fill="none">
                          <path d="M2 6l3 3 5-5" stroke="#4ade80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                <a href="https://t.me/Shanzhie" target="_blank" rel="noopener noreferrer"
                  className={`w-full py-2.5 rounded-xl text-sm font-medium text-white text-center bg-gradient-to-r ${p.color} hover:opacity-90 transition-opacity`}>
                  Order Now
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Courses */}
      <section className="max-w-5xl mx-auto px-4 pb-16">
        {/* Section header */}
        <div className="flex items-center gap-4 mb-6">
          <div>
            <p className="text-xs font-bold tracking-widest text-gray-500 uppercase mb-1">Available Courses</p>
            <div className="h-0.5 w-16 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" />
          </div>
        </div>

        {/* Discount banner */}
        <div className="relative overflow-hidden rounded-2xl mb-6 bg-gradient-to-r from-amber-600/20 via-orange-500/15 to-amber-600/20 border border-amber-500/40 px-6 py-4">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(245,158,11,0.12)_0%,_transparent_70%)]" />
          <div className="relative flex flex-col sm:flex-row items-center justify-center gap-3 text-center">
            <div className="flex items-center gap-2">
              <span className="text-lg">🏷️</span>
              <p className="text-white font-semibold text-sm sm:text-base">
                Get an <span className="text-amber-400 font-bold">exclusive discount</span> on all courses!
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-gray-400 text-sm hidden sm:inline">Use code</span>
              <span className="font-black text-amber-400 bg-amber-400/15 border-2 border-amber-400/60 px-4 py-1.5 rounded-xl tracking-[0.2em] text-sm sm:text-base shadow-lg shadow-amber-500/20 animate-pulse">
                SANIE
              </span>
              <span className="text-gray-400 text-sm sm:hidden">at checkout</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Facebook Automation */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl flex flex-col overflow-hidden hover:border-blue-500/50 transition-colors">
            <div className="h-1.5 w-full bg-blue-500" />
            <div className="p-6 flex flex-col flex-1">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/30">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="white"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                </div>
                <div>
                  <h3 className="font-bold text-white text-base leading-snug">Facebook Automation</h3>
                  <p className="text-sm text-gray-500 mt-0.5">Full AI Pipeline with Dynamic Master Prompts</p>
                </div>
              </div>
              <ul className="space-y-2 flex-1 mb-6">
                {['Art Style Bending/Cloning & Character Creation','Page Setup & Logo Creation','Script → Image → Video (Automated)','Script → Video (Automated)','Advance Bulk Creation Tools','Applicable to ANY niche or topic'].map(f => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-gray-400">
                    <span className="text-blue-400 mt-0.5 shrink-0 font-bold">›</span>{f}
                  </li>
                ))}
              </ul>
              <a href="https://t.me/Shanzhie" target="_blank" rel="noopener noreferrer"
                className="w-full py-3 rounded-xl text-sm font-semibold text-white text-center bg-blue-600 hover:bg-blue-500 transition-colors flex items-center justify-center gap-2">
                Inquire Now
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </a>
            </div>
          </div>

          {/* YouTube Growth */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl flex flex-col overflow-hidden hover:border-red-500/50 transition-colors">
            <div className="h-1.5 w-full bg-red-500" />
            <div className="p-6 flex flex-col flex-1">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 rounded-2xl bg-red-600 flex items-center justify-center shrink-0 shadow-lg shadow-red-500/30">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="white"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                </div>
                <div>
                  <h3 className="font-bold text-white text-base leading-snug">YouTube Growth</h3>
                  <p className="text-sm text-gray-500 mt-0.5">Non-AI · Hybrid AI · Commentary</p>
                </div>
              </div>
              <ul className="space-y-2 flex-1 mb-6">
                {['How I grow my channel to 100k+ subscribers (earnings revealed)','Podcast, Commentary & Ranking Videos','Hybrid AI Content Strategy','Master Prompt for Clip Generation','Avoiding Common Pitfalls and Strikes','Deep dive into Hook and Audience Retention'].map(f => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-gray-400">
                    <span className="text-red-400 mt-0.5 shrink-0 font-bold">›</span>{f}
                  </li>
                ))}
              </ul>
              <a href="https://t.me/Shanzhie" target="_blank" rel="noopener noreferrer"
                className="w-full py-3 rounded-xl text-sm font-semibold text-white text-center bg-red-600 hover:bg-red-500 transition-colors flex items-center justify-center gap-2">
                Inquire Now
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </a>
            </div>
          </div>

          {/* AI TikTok Affiliate */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl flex flex-col overflow-hidden hover:border-pink-500/50 transition-colors">
            <div className="h-1.5 w-full bg-gradient-to-r from-cyan-400 via-pink-500 to-pink-600" />
            <div className="p-6 flex flex-col flex-1">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 rounded-2xl bg-black flex items-center justify-center shrink-0 shadow-lg shadow-pink-500/20 border border-gray-700">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="white"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.77a4.85 4.85 0 0 1-1.01-.08z"/></svg>
                </div>
                <div>
                  <h3 className="font-bold text-white text-base leading-snug">AI TikTok Affiliate</h3>
                  <p className="text-sm text-gray-500 mt-0.5">AI-Powered Affiliate Marketing</p>
                </div>
              </div>
              <ul className="space-y-2 flex-1 mb-6">
                {['AI-Powered Affiliate Content','TikTok Shop Integration','Automated Video Pipeline','Faceless Content Creation','Monetization Strategy','Step-by-step guidance'].map(f => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-gray-400">
                    <span className="text-pink-400 mt-0.5 shrink-0 font-bold">›</span>{f}
                  </li>
                ))}
              </ul>
              <a href="https://t.me/Shanzhie" target="_blank" rel="noopener noreferrer"
                className="w-full py-3 rounded-xl text-sm font-semibold text-white text-center bg-gradient-to-r from-cyan-500 to-pink-600 hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                Inquire Now
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="border-t border-gray-800">
        <div className="max-w-5xl mx-auto px-4 py-12 text-center">
          <h2 className="text-xl font-bold text-white mb-2">Have questions?</h2>
          <p className="text-gray-400 text-sm mb-6">Reach out before placing an order — we're happy to help.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href="https://t.me/Shanzhie" target="_blank" rel="noopener noreferrer"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-900/40 border border-sky-800/60 text-sky-400 text-sm font-medium hover:bg-sky-900/60 transition-colors">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.248-2.04 9.62c-.152.67-.548.835-1.112.52l-3.08-2.27-1.485 1.43c-.164.164-.302.302-.618.302l.22-3.123 5.678-5.128c.247-.22-.054-.342-.383-.122L7.46 14.617l-3.023-.944c-.657-.205-.67-.657.137-.973l11.83-4.561c.547-.198 1.025.133.848.963l.31-.854z"/></svg>
              Telegram
            </a>
            <a href="https://discord.com/users/shan7156" target="_blank" rel="noopener noreferrer"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-900/40 border border-indigo-800/60 text-indigo-400 text-sm font-medium hover:bg-indigo-900/60 transition-colors">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.015.043.031.053a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>
              Discord
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-800 py-5 text-center text-xs text-gray-600">
        © {new Date().getFullYear()} Sanie Digital · All rights reserved
      </footer>
    </div>
  )
}
