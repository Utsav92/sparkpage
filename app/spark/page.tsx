'use client'
import { Suspense, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import SparkContent from '@/components/SparkContent'
import PodcastPlayer from '@/components/PodcastPlayer'
import SlidesView from '@/components/SlidesView'
import MindmapView from '@/components/MindmapView'
import FlashcardsView from '@/components/FlashcardsView'
import FinanceAnalytics from '@/components/FinanceAnalytics'
import RecipeExtras from '@/components/RecipeExtras'
import TravelExtras from '@/components/TravelExtras'
import { AGENT_LIST } from '@/lib/agents'

type Format = 'sparkpage' | 'analytics' | 'podcast' | 'slides' | 'mindmap' | 'flashcards'

const BASE_FORMATS: { id: Format; label: string; icon: string }[] = [
  { id: 'sparkpage',  label: 'Sparkpage',  icon: '✦'  },
  { id: 'podcast',    label: 'Podcast',    icon: '🎙️' },
  { id: 'slides',     label: 'Slides',     icon: '📊' },
  { id: 'mindmap',    label: 'Mind Map',   icon: '🧠' },
  { id: 'flashcards', label: 'Flashcards', icon: '🃏' },
]

const FINANCE_FORMAT: { id: Format; label: string; icon: string } =
  { id: 'analytics', label: 'Analytics', icon: '📈' }

function SparkPage() {
  const params  = useSearchParams()
  const router  = useRouter()
  const query   = params.get('q') ?? ''
  const agentId = params.get('agent') ?? 'general'
  const [input, setInput]             = useState(query)
  const [format, setFormat]           = useState<Format>('sparkpage')
  const [sparkContent, setSparkContent] = useState('')

  if (!query) { router.replace('/'); return null }

  const isFinance = agentId === 'finance'
  const formats   = isFinance
    ? [BASE_FORMATS[0], FINANCE_FORMAT, ...BASE_FORMATS.slice(1)]
    : BASE_FORMATS

  function newSearch(q = input.trim()) {
    if (q && q !== query) router.push(`/spark?q=${encodeURIComponent(q)}&agent=${agentId}`)
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Top bar */}
      <header className="flex-shrink-0 border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-3">
          <button onClick={() => router.push('/')} className="flex items-center gap-2 flex-shrink-0 hover:opacity-80 transition-opacity">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">✦</span>
            </div>
            <span className="font-bold text-gray-900 text-sm hidden sm:block">Sparkpage</span>
          </button>

          <div className="flex-1 flex items-center gap-2 bg-gray-100 rounded-xl px-3 py-1.5 max-w-2xl">
            <svg className="w-4 h-4 text-gray-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              className="flex-1 text-sm bg-transparent outline-none text-gray-900 placeholder-gray-400"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && newSearch()}
            />
          </div>

          <div className="hidden md:flex gap-1.5">
            {AGENT_LIST.map(a => (
              <button key={a.id}
                onClick={() => router.push(`/spark?q=${encodeURIComponent(query)}&agent=${a.id}`)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                  a.id === agentId ? 'bg-violet-600 text-white border-violet-600' : 'bg-white text-gray-500 border-gray-200 hover:border-violet-200 hover:text-violet-600'
                }`}>
                <span>{a.icon}</span><span className="hidden lg:block">{a.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Format tabs */}
        <div className="border-t border-gray-100 max-w-7xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto py-1 scrollbar-hide">
            {formats.map(f => {
              const isAnalytics = f.id === 'analytics'
              return (
                <button
                  key={f.id}
                  onClick={() => setFormat(f.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                    format === f.id
                      ? isAnalytics
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-violet-50 text-violet-700 border border-violet-200'
                      : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                  }`}
                >
                  <span>{f.icon}</span>
                  <span>{f.label}</span>
                  {isAnalytics && format !== 'analytics' && (
                    <span className="ml-0.5 text-xs bg-emerald-100 text-emerald-600 px-1.5 py-0.5 rounded-full font-semibold">
                      NEW
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 min-h-0 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 py-6">
          {format === 'sparkpage' && (
            <>
              <SparkContent
                key={`${query}-${agentId}`}
                query={query}
                agentId={agentId}
                onContentReady={setSparkContent}
              />
              {agentId === 'recipe' && (
                <RecipeExtras key={`recipe-extras-${query}`} query={query} />
              )}
              {agentId === 'travel' && (
                <TravelExtras key={`travel-extras-${query}`} query={query} />
              )}
            </>
          )}
          {format === 'analytics' && (
            <FinanceAnalytics key={`analytics-${query}`} query={query} sparkContent={sparkContent} />
          )}
          {format === 'podcast' && (
            <PodcastPlayer key={`podcast-${query}`} query={query} sparkContent={sparkContent} />
          )}
          {format === 'slides' && (
            <SlidesView key={`slides-${query}`} query={query} sparkContent={sparkContent} />
          )}
          {format === 'mindmap' && (
            <MindmapView key={`mindmap-${query}`} query={query} sparkContent={sparkContent} />
          )}
          {format === 'flashcards' && (
            <FlashcardsView key={`flashcards-${query}`} query={query} sparkContent={sparkContent} />
          )}
        </div>
      </main>
    </div>
  )
}

export default function SparkPageWrapper() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center animate-pulse">
            <span className="text-white font-bold">✦</span>
          </div>
          <p className="text-gray-400 text-sm">Loading…</p>
        </div>
      </div>
    }>
      <SparkPage />
    </Suspense>
  )
}
