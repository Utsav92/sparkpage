'use client'
import { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import type { Source } from '@/lib/search'
import SourceCard from './SourceCard'
import ChatPanel from './ChatPanel'
import { AGENT_LIST } from '@/lib/agents'

interface Props { query: string; agentId: string; onContentReady?: (c: string) => void }

type Phase = 'searching' | 'generating' | 'done' | 'error'

export default function SparkContent({ query, agentId, onContentReady }: Props) {
  const [phase, setPhase]       = useState<Phase>('searching')
  const [sources, setSources]   = useState<Source[]>([])
  const [content, setContent]   = useState('')
  const [error, setError]       = useState('')
  const [chatOpen, setChatOpen] = useState(false)
  const contentRef              = useRef('')
  const agent = AGENT_LIST.find(a => a.id === agentId) ?? AGENT_LIST[0]

  useEffect(() => {
    let cancelled = false
    contentRef.current = ''
    setContent('')
    setSources([])
    setPhase('searching')
    setError('')

    async function stream() {
      try {
        const res = await fetch('/api/spark', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query, agentId }),
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        if (!res.body) throw new Error('No response body')

        const reader = res.body.getReader()
        const dec = new TextDecoder()
        let buf = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          if (cancelled) return

          buf += dec.decode(value, { stream: true })
          const lines = buf.split('\n')
          buf = lines.pop() ?? ''

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            const raw = line.slice(6).trim()
            if (!raw) continue
            try {
              const msg = JSON.parse(raw)
              if (msg.type === 'sources') {
                setSources(msg.data)
                setPhase('generating')
              } else if (msg.type === 'content') {
                contentRef.current += msg.data
                setContent(contentRef.current)
              } else if (msg.type === 'done') {
                setPhase('done')
                onContentReady?.(contentRef.current)
              }
            } catch { /* ignore parse errors */ }
          }
        }
        if (!cancelled) { setPhase('done'); onContentReady?.(contentRef.current) }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Something went wrong')
          setPhase('error')
        }
      }
    }

    stream()
    return () => { cancelled = true }
  }, [query, agentId])

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      {/* Main content area */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">{agent.icon}</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: agent.color + '22', color: agent.color }}>
              {agent.name}
            </span>
            {phase === 'searching' && (
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 bg-violet-500 rounded-full animate-pulse" />
                Searching…
              </span>
            )}
            {phase === 'generating' && (
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <span className="inline-block w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                Generating Sparkpage…
              </span>
            )}
            {phase === 'done' && (
              <span className="text-xs text-green-600 font-medium">✓ Complete</span>
            )}
          </div>
          <h1 className="text-2xl font-bold text-gray-900 leading-tight">{query}</h1>
        </div>

        {/* Sources strip (top) */}
        {sources.length > 0 && (
          <div className="mb-5 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {sources.slice(0, 6).map((s, i) => (
              <a
                key={i}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 flex items-center gap-2 px-3 py-2 bg-white border border-gray-100 rounded-xl hover:border-violet-200 hover:bg-violet-50 transition-all max-w-[180px] group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.favicon} alt="" className="w-4 h-4 rounded-sm flex-shrink-0" onError={e => (e.currentTarget.style.display='none')} />
                <span className="text-xs text-gray-600 truncate group-hover:text-violet-600">{s.domain}</span>
              </a>
            ))}
          </div>
        )}

        {/* Error state */}
        {phase === 'error' && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
            {error || 'Failed to generate Sparkpage. Check your API key.'}
          </div>
        )}

        {/* Searching skeleton */}
        {phase === 'searching' && (
          <div className="space-y-3 animate-pulse">
            {[80, 60, 90, 50, 70].map((w, i) => (
              <div key={i} className="h-4 bg-gray-200 rounded-full" style={{ width: `${w}%` }} />
            ))}
          </div>
        )}

        {/* Markdown content */}
        {content && (
          <div className={`prose max-w-none ${phase !== 'done' ? 'streaming' : ''}`}>
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
              {content}
            </ReactMarkdown>
          </div>
        )}

        {/* Chat toggle (mobile/small) */}
        {phase === 'done' && (
          <button
            onClick={() => setChatOpen(o => !o)}
            className="mt-6 lg:hidden w-full py-2.5 rounded-xl border border-violet-200 text-violet-600 text-sm font-medium hover:bg-violet-50 transition-colors"
          >
            {chatOpen ? 'Hide' : 'Open'} follow-up chat
          </button>
        )}

        {/* Mobile chat panel */}
        {chatOpen && (
          <div className="lg:hidden mt-4 h-96 rounded-2xl border border-gray-200 bg-white overflow-hidden shadow-sm">
            <ChatPanel query={query} agentId={agentId} sparkContent={content} />
          </div>
        )}
      </div>

      {/* Right sidebar */}
      <div className="hidden lg:flex flex-col gap-4 w-80 flex-shrink-0">
        {/* Sources list */}
        {sources.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <span>📎</span> Sources
              <span className="ml-auto text-xs text-gray-400 font-normal">{sources.length} found</span>
            </h3>
            <div className="space-y-2">
              {sources.map((s, i) => <SourceCard key={i} source={s} index={i} />)}
            </div>
          </div>
        )}

        {/* Chat panel */}
        {phase === 'done' && (
          <div className="flex-1 min-h-0 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden" style={{ minHeight: '400px' }}>
            <ChatPanel query={query} agentId={agentId} sparkContent={content} />
          </div>
        )}
      </div>
    </div>
  )
}
