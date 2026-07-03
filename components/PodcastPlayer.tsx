'use client'
import { useEffect, useRef, useState } from 'react'

export default function PodcastPlayer({ query, sparkContent }: { query: string; sparkContent: string }) {
  const [loading, setLoading]   = useState(false)
  const [script, setScript]     = useState('')
  const [audioSrc, setAudioSrc] = useState('')
  const [error, setError]       = useState('')
  const [playing, setPlaying]   = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const audioRef  = useRef<HTMLAudioElement>(null)
  const generated = useRef(false)

  useEffect(() => {
    if (generated.current) return
    generated.current = true
    generate()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function generate() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/podcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, sparkContent }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? `HTTP ${res.status}`)
      const { script: s, audioBase64 } = json
      setScript(s)
      const bytes = Uint8Array.from(atob(audioBase64), c => c.charCodeAt(0))
      const blob  = new Blob([bytes], { type: 'audio/mpeg' })
      setAudioSrc(URL.createObjectURL(blob))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to generate podcast')
    } finally {
      setLoading(false)
    }
  }

  function togglePlay() {
    if (!audioRef.current) return
    playing ? audioRef.current.pause() : audioRef.current.play()
    setPlaying(p => !p)
  }

  function seek(delta: number) {
    if (audioRef.current) audioRef.current.currentTime += delta
  }

  function fmt(s: number) {
    return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
  }

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-20 h-20 rounded-full bg-violet-100 flex items-center justify-center animate-pulse text-4xl">🎙️</div>
      <p className="text-gray-500 font-medium">Generating podcast…</p>
      <p className="text-gray-400 text-sm">Writing 5-min script + synthesizing HD audio (~30s)</p>
    </div>
  )

  if (error) return (
    <div className="max-w-lg mx-auto p-5 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-sm text-center">{error}</div>
  )

  if (!audioSrc) return null

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Player card */}
      <div className="rounded-2xl overflow-hidden shadow-lg bg-gradient-to-br from-violet-600 to-indigo-700 text-white p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl flex-shrink-0">🎙️</div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-violet-200 uppercase tracking-widest">AI Podcast</p>
            <h3 className="font-bold text-lg leading-tight mt-1 truncate">{query}</h3>
            <p className="text-sm text-violet-300 mt-0.5">Nova voice · ~5 min · HD</p>
          </div>
        </div>

        {/* Progress */}
        <input
          type="range" min={0} max={duration || 100} value={progress}
          onChange={e => { const t = +e.target.value; setProgress(t); if (audioRef.current) audioRef.current.currentTime = t }}
          className="w-full mb-1 accent-white cursor-pointer"
        />
        <div className="flex justify-between text-xs text-violet-300 mb-5">
          <span>{fmt(progress)}</span><span>{fmt(duration)}</span>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-5">
          <button onClick={() => seek(-10)} className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-lg transition-colors" title="−10s">⟪</button>
          <button onClick={togglePlay} className="w-16 h-16 rounded-full bg-white text-violet-700 flex items-center justify-center text-2xl shadow-lg hover:scale-105 transition-transform">
            {playing ? '⏸' : '▶'}
          </button>
          <button onClick={() => seek(10)} className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-lg transition-colors" title="+10s">⟫</button>
        </div>
      </div>

      {/* Transcript */}
      {script && (
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h4 className="text-sm font-semibold text-gray-600 mb-3 flex items-center gap-2">📄 Transcript</h4>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">{script}</p>
        </div>
      )}

      <audio
        ref={audioRef} src={audioSrc}
        onTimeUpdate={() => setProgress(audioRef.current?.currentTime ?? 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration ?? 0)}
        onEnded={() => setPlaying(false)}
      />
    </div>
  )
}
