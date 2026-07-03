'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AGENT_LIST } from '@/lib/agents'

export default function Home() {
  const router = useRouter()
  const [query, setQuery]   = useState('')
  const [agent, setAgent]   = useState('general')
  const [focused, setFocused] = useState(false)

  const currentAgent = AGENT_LIST.find(a => a.id === agent) ?? AGENT_LIST[0]

  function search(q = query) {
    const trimmed = q.trim()
    if (!trimmed) return
    router.push(`/spark?q=${encodeURIComponent(trimmed)}&agent=${agent}`)
  }

  function selectAgent(id: string) {
    setAgent(id)
    setQuery('')
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 pb-24">
      {/* Logo */}
      <div className="mb-8 flex flex-col items-center gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg">
            <span className="text-white text-xl font-bold">✦</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 tracking-tight">Sparkpage</h1>
        </div>
        <p className="text-gray-500 text-lg text-center">AI-generated answers, podcasts, slides & more</p>
      </div>

      {/* Agent selector */}
      <div className="flex flex-wrap gap-2 justify-center mb-5">
        {AGENT_LIST.map(a => (
          <button
            key={a.id}
            onClick={() => selectAgent(a.id)}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium border transition-all ${
              agent === a.id
                ? 'bg-violet-600 text-white border-violet-600 shadow-sm'
                : 'bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:text-violet-600'
            }`}
          >
            <span>{a.icon}</span>{a.name}
          </button>
        ))}
      </div>

      {/* Search box */}
      <div className={`w-full max-w-2xl rounded-2xl border bg-white shadow-sm transition-all ${
        focused ? 'border-violet-400 shadow-violet-100 shadow-md' : 'border-gray-200 hover:border-gray-300'
      }`}>
        <div className="flex items-center p-2 pl-4 gap-2">
          <svg className="w-5 h-5 text-gray-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            className="flex-1 py-2 text-base outline-none text-gray-900 placeholder-gray-400 bg-transparent"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={e => e.key === 'Enter' && search()}
            placeholder={currentAgent.placeholder}
            autoFocus
          />
          <button
            onClick={() => search()}
            disabled={!query.trim()}
            className="flex-shrink-0 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Search
          </button>
        </div>
      </div>

      {/* Example queries — change per agent */}
      <div className="mt-5 w-full max-w-2xl">
        <p className="text-xs text-gray-400 text-center mb-3 font-medium uppercase tracking-wider">
          {currentAgent.icon} Try asking
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {currentAgent.examples.map(ex => (
            <button
              key={ex}
              onClick={() => { setQuery(ex); search(ex) }}
              className="px-3 py-1.5 rounded-full text-xs font-medium bg-white border border-gray-200 text-gray-500 hover:text-violet-600 hover:border-violet-200 hover:bg-violet-50 transition-all"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {/* Footer */}
      <p className="absolute bottom-6 text-xs text-gray-400">
        Sparkpage · Powered by GPT-4o · Built with Next.js
      </p>
    </main>
  )
}
