'use client'
import { useEffect, useRef, useState } from 'react'

interface Card { question: string; answer: string }
interface CardData { title: string; cards: Card[] }

export default function FlashcardsView({ query, sparkContent }: { query: string; sparkContent: string }) {
  const [loading, setLoading]   = useState(false)
  const [data, setData]         = useState<CardData | null>(null)
  const [error, setError]       = useState('')
  const [flipped, setFlipped]   = useState<Set<number>>(new Set())
  const generated = useRef(false)

  useEffect(() => {
    if (generated.current) return
    generated.current = true
    generate()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function generate() {
    setLoading(true)
    try {
      const res = await fetch('/api/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, sparkContent }),
      })
      setData(await res.json())
    } catch { setError('Failed to generate flashcards') }
    finally { setLoading(false) }
  }

  function toggle(i: number) {
    setFlipped(f => {
      const n = new Set(f)
      n.has(i) ? n.delete(i) : n.add(i)
      return n
    })
  }

  function resetAll() { setFlipped(new Set()) }

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="text-5xl">🃏</div>
      <p className="text-gray-500 font-medium animate-pulse">Generating flashcards…</p>
    </div>
  )
  if (error) return <div className="p-5 bg-red-50 rounded-2xl text-red-600 text-sm text-center">{error}</div>
  if (!data) return null

  const total    = data.cards.length
  const revealed = flipped.size

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-bold text-gray-900">{data.title || query}</h3>
          <p className="text-sm text-gray-400 mt-0.5">{revealed} of {total} revealed · click a card to flip</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-sm font-medium text-violet-600">{Math.round(revealed / total * 100)}%</div>
          <div className="w-28 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-violet-500 rounded-full transition-all" style={{ width: `${revealed / total * 100}%` }} />
          </div>
          {revealed > 0 && (
            <button onClick={resetAll} className="text-xs text-gray-400 hover:text-gray-600 transition-colors">Reset</button>
          )}
        </div>
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.cards.map((card, i) => {
          const isFlipped = flipped.has(i)
          return (
            <div
              key={i}
              onClick={() => toggle(i)}
              className="cursor-pointer select-none"
              style={{ perspective: '800px', height: 180 }}
            >
              <div
                className="relative w-full h-full"
                style={{
                  transition: 'transform 0.5s',
                  transformStyle: 'preserve-3d',
                  transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                }}
              >
                {/* Front — question */}
                <div
                  className="absolute inset-0 bg-white border border-gray-100 rounded-2xl p-4 flex flex-col items-center justify-center shadow-sm hover:shadow-md hover:border-violet-200 transition-shadow"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <div className="text-xs font-semibold text-violet-400 uppercase tracking-widest mb-3">Question</div>
                  <p className="text-center text-gray-800 font-medium text-sm leading-relaxed">{card.question}</p>
                  <div className="mt-3 text-xs text-gray-300">tap to reveal</div>
                </div>

                {/* Back — answer */}
                <div
                  className="absolute inset-0 bg-violet-50 border border-violet-200 rounded-2xl p-4 flex flex-col items-center justify-center"
                  style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
                >
                  <div className="text-xs font-semibold text-violet-500 uppercase tracking-widest mb-3">Answer</div>
                  <p className="text-center text-gray-700 text-sm leading-relaxed">{card.answer}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
