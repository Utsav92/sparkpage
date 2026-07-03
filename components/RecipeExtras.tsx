'use client'
import { useEffect, useRef, useState } from 'react'

interface Video {
  id: string; title: string; thumbnail: string
  channel: string; duration: number; views: number; url: string
}

function pollinationsUrl(prompt: string, seed: number) {
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=800&height=600&nologo=true&seed=${seed}`
}

function fmtDuration(s: number) {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
    : `${m}:${String(sec).padStart(2, '0')}`
}

function fmtViews(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M views`
  if (n >= 1_000)     return `${(n / 1_000).toFixed(0)}K views`
  return `${n} views`
}

function RecipeImage({ prompt, seed, label }: { prompt: string; seed: number; label: string }) {
  const [loaded, setLoaded] = useState(false)
  const [errored, setErrored] = useState(false)
  const url = pollinationsUrl(prompt, seed)

  return (
    <div className="rounded-2xl overflow-hidden bg-gray-100 relative aspect-[4/3]">
      {!loaded && !errored && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 gap-2">
          <svg className="w-8 h-8 animate-spin text-gray-300" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
          </svg>
          <span className="text-xs text-gray-400">Generating image…</span>
        </div>
      )}
      {errored && (
        <div className="absolute inset-0 flex items-center justify-center text-gray-300 text-4xl">🍽️</div>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url} alt={label}
        className={`w-full h-full object-cover transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        onLoad={() => setLoaded(true)}
        onError={() => { setErrored(true); setLoaded(true) }}
      />
      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-3">
        <p className="text-white text-xs font-medium">{label}</p>
      </div>
    </div>
  )
}

function VideoCard({ video, onClick }: { video: Video; onClick: () => void }) {
  const [thumbErr, setThumbErr] = useState(false)
  return (
    <button
      onClick={onClick}
      className="group text-left w-full bg-white rounded-2xl border border-gray-100 overflow-hidden hover:border-red-200 hover:shadow-md transition-all shadow-sm"
    >
      <div className="relative aspect-video bg-gray-100 overflow-hidden">
        {!thumbErr ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={video.thumbnail} alt={video.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setThumbErr(true)} />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300 text-4xl">▶</div>
        )}
        {/* Play overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
          <div className="w-14 h-14 rounded-full bg-red-600 flex items-center justify-center shadow-xl">
            <svg className="w-6 h-6 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z"/>
            </svg>
          </div>
        </div>
        {/* Duration badge */}
        <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs font-mono px-1.5 py-0.5 rounded">
          {fmtDuration(video.duration)}
        </div>
      </div>
      <div className="p-3">
        <p className="text-sm font-semibold text-gray-800 line-clamp-2 leading-snug group-hover:text-red-600 transition-colors">
          {video.title}
        </p>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-gray-500 truncate">{video.channel}</span>
          <span className="text-xs text-gray-400 flex-shrink-0 ml-2">{fmtViews(video.views)}</span>
        </div>
      </div>
    </button>
  )
}

function VideoModal({ video, onClose }: { video: Video; onClose: () => void }) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-black rounded-2xl overflow-hidden w-full max-w-3xl shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="aspect-video">
          <iframe
            src={`https://www.youtube.com/embed/${video.id}?autoplay=1`}
            title={video.title}
            className="w-full h-full"
            allow="autoplay; encrypted-media"
            allowFullScreen
          />
        </div>
        <div className="p-4 flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold text-white">{video.title}</p>
            <p className="text-sm text-gray-400 mt-0.5">{video.channel} · {fmtViews(video.views)}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors flex-shrink-0 text-xl">✕</button>
        </div>
      </div>
    </div>
  )
}

export default function RecipeExtras({ query }: { query: string }) {
  const [videos, setVideos]       = useState<Video[]>([])
  const [videoLoading, setVideoLoading] = useState(true)
  const [activeVideo, setActiveVideo]   = useState<Video | null>(null)
  const fetched = useRef(false)

  useEffect(() => {
    if (fetched.current) return
    fetched.current = true

    fetch('/api/recipe-videos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    })
      .then(r => r.json())
      .then(d => setVideos(d.videos ?? []))
      .catch(() => setVideos([]))
      .finally(() => setVideoLoading(false))
  }, [query])

  const dishName = query
  const heroPrompt   = `${dishName}, professional food photography, beautifully plated, restaurant quality, natural lighting, bokeh, 4k, delicious`
  const stepsPrompt  = `${dishName} ingredients flat lay, overhead view, food photography, clean background, colorful fresh ingredients, natural light`
  const platedPrompt = `${dishName} close up, macro food photography, steam rising, vibrant colors, appetizing, 4k`

  return (
    <div className="mt-8 space-y-8 border-t border-gray-100 pt-8">
      {/* Recipe Images */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <span>📸</span> Recipe Gallery
          <span className="text-xs font-normal text-gray-400 ml-1">AI-generated visuals</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <RecipeImage prompt={heroPrompt}   seed={1} label="Finished Dish" />
          <RecipeImage prompt={stepsPrompt}  seed={2} label="Ingredients" />
          <RecipeImage prompt={platedPrompt} seed={3} label="Close-up" />
        </div>
      </div>

      {/* YouTube Videos */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 24 24">
            <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8z"/>
            <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white"/>
          </svg>
          Video Tutorials
        </h2>

        {videoLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="rounded-2xl bg-gray-100 overflow-hidden animate-pulse">
                <div className="aspect-video bg-gray-200" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-full" />
                  <div className="h-3 bg-gray-200 rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : videos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {videos.map(v => (
              <VideoCard key={v.id} video={v} onClick={() => setActiveVideo(v)} />
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center p-8 bg-white rounded-2xl border border-gray-100">
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(query + ' recipe')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-3 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8z"/>
                <polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white"/>
              </svg>
              Search YouTube for "{query} recipe"
            </a>
          </div>
        )}
      </div>

      {activeVideo && <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />}
    </div>
  )
}
