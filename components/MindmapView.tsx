'use client'
import { useEffect, useRef, useState } from 'react'

interface Branch { label: string; color: string; children: string[] }
interface MapData { root: string; branches: Branch[] }

export default function MindmapView({ query, sparkContent }: { query: string; sparkContent: string }) {
  const [loading, setLoading] = useState(false)
  const [data, setData]       = useState<MapData | null>(null)
  const [error, setError]     = useState('')
  const generated = useRef(false)

  useEffect(() => {
    if (generated.current) return
    generated.current = true
    generate()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function generate() {
    setLoading(true)
    try {
      const res = await fetch('/api/mindmap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, sparkContent }),
      })
      setData(await res.json())
    } catch { setError('Failed to generate mindmap') }
    finally { setLoading(false) }
  }

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="text-5xl animate-spin">🧠</div>
      <p className="text-gray-500 font-medium">Building mind map…</p>
    </div>
  )
  if (error) return <div className="p-5 bg-red-50 rounded-2xl text-red-600 text-sm text-center">{error}</div>
  if (!data) return null

  const left  = data.branches.slice(0, Math.ceil(data.branches.length / 2))
  const right = data.branches.slice(Math.ceil(data.branches.length / 2))

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[700px] flex items-start justify-center gap-6 py-8 px-4">
        {/* Left branches */}
        <div className="flex flex-col gap-6 items-end pt-4">
          {left.map((b, i) => (
            <BranchCard key={i} branch={b} side="left" />
          ))}
        </div>

        {/* Center root */}
        <div className="flex flex-col items-center gap-2 flex-shrink-0">
          <div className="w-36 h-36 rounded-full bg-gradient-to-br from-violet-600 to-indigo-700 text-white flex items-center justify-center text-center shadow-xl font-bold text-sm px-3 leading-snug">
            {data.root}
          </div>
        </div>

        {/* Right branches */}
        <div className="flex flex-col gap-6 items-start pt-4">
          {right.map((b, i) => (
            <BranchCard key={i} branch={b} side="right" />
          ))}
        </div>
      </div>
    </div>
  )
}

function BranchCard({ branch, side }: { branch: Branch; side: 'left' | 'right' }) {
  return (
    <div className={`flex ${side === 'left' ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
      {/* Branch label */}
      <div
        className="px-4 py-2 rounded-xl font-semibold text-white text-sm shadow-md flex-shrink-0 max-w-[140px] text-center leading-snug"
        style={{ background: branch.color }}
      >
        {branch.label}
      </div>

      {/* Children */}
      <div className={`flex flex-col gap-1.5 mt-0.5 ${side === 'left' ? 'items-end' : 'items-start'}`}>
        {branch.children.map((child, j) => (
          <div
            key={j}
            className="px-3 py-1.5 bg-white border rounded-lg text-xs text-gray-700 shadow-sm max-w-[160px] leading-snug"
            style={{ borderColor: branch.color + '40' }}
          >
            {child}
          </div>
        ))}
      </div>
    </div>
  )
}
