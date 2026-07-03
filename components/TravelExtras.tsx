'use client'
import { useEffect, useRef, useState } from 'react'

interface Place { name: string; type: string; description: string }
interface TravelData {
  destination: string; mapQuery: string; country: string; region: string
  timezone: string; language: string; currency: string; bestTime: string
  climate: string; population: string; knownFor: string[]
  mustVisit: Place[]; imagePrompts: string[]
  lat?: number; lon?: number
}

function pollinationsUrl(prompt: string, seed: number, w = 800, h = 500) {
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt + ', professional travel photography, 4k')}?width=${w}&height=${h}&nologo=true&seed=${seed}`
}

function TravelImage({ prompt, seed, label, className = '' }: { prompt: string; seed: number; label: string; className?: string }) {
  const [attempt, setAttempt] = useState(0)
  const [loaded, setLoaded]   = useState(false)
  const [err, setErr]         = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Reset on retry
  useEffect(() => {
    setLoaded(false)
    setErr(false)
    setElapsed(0)
    timerRef.current = setInterval(() => setElapsed(s => s + 1), 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [attempt])

  useEffect(() => {
    if ((loaded || err) && timerRef.current) clearInterval(timerRef.current)
  }, [loaded, err])

  // Use a different seed on retry so we get a fresh image
  const url = pollinationsUrl(prompt, seed + attempt * 37)

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-gray-100 ${className}`}>
      {!loaded && !err && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gray-100 z-10">
          <svg className="w-7 h-7 animate-spin text-gray-300" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
          </svg>
          <span className="text-xs text-gray-400 font-medium">Generating image…</span>
          {elapsed > 5 && <span className="text-xs text-gray-300">{elapsed}s</span>}
        </div>
      )}
      {err && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gray-100 z-10">
          <span className="text-3xl">🏔️</span>
          <button
            onClick={() => setAttempt(a => a + 1)}
            className="text-xs bg-white border border-gray-200 text-gray-600 px-3 py-1.5 rounded-full hover:border-violet-300 hover:text-violet-600 transition-colors"
          >
            Retry
          </button>
        </div>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={attempt}
        src={url}
        alt={label}
        className={`w-full h-full object-cover transition-opacity duration-700 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        onLoad={() => setLoaded(true)}
        onError={() => { setErr(true); setLoaded(true) }}
      />
      {loaded && !err && (
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/55 to-transparent p-2.5">
          <p className="text-white text-xs font-medium truncate">{label}</p>
        </div>
      )}
    </div>
  )
}

const PLACE_ICONS: Record<string, string> = {
  temple: '⛩️', shrine: '⛩️', church: '⛪', mosque: '🕌', museum: '🏛️',
  beach: '🏖️', park: '🌳', palace: '🏰', castle: '🏰', tower: '🗼',
  market: '🛒', restaurant: '🍽️', garden: '🌸', mountain: '⛰️', lake: '🏞️',
  island: '🏝️', waterfall: '💧', zoo: '🦁', gallery: '🎨', stadium: '🏟️',
}
function placeIcon(type: string) {
  const t = type.toLowerCase()
  return Object.entries(PLACE_ICONS).find(([k]) => t.includes(k))?.[1] ?? '📍'
}

export default function TravelExtras({ query }: { query: string }) {
  const [data, setData]       = useState<TravelData | null>(null)
  const [loading, setLoading] = useState(true)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [activeImg, setActiveImg] = useState<{ prompt: string; seed: number; label: string } | null>(null)
  const fetched = useRef(false)

  useEffect(() => {
    if (fetched.current) return
    fetched.current = true
    fetch('/api/travel-media', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query }),
    })
      .then(r => r.json())
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [query])

  if (loading) return (
    <div className="mt-8 pt-8 border-t border-gray-100 flex flex-col items-center justify-center py-16 gap-3">
      <div className="text-4xl animate-bounce">🗺️</div>
      <p className="text-gray-500 font-medium">Loading map, images & location info…</p>
    </div>
  )
  if (!data) return null

  const mapSrc = data.lat && data.lon
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${data.lon - 0.15},${data.lat - 0.12},${data.lon + 0.15},${data.lat + 0.12}&layer=mapnik&marker=${data.lat},${data.lon}`
    : `https://maps.google.com/maps?q=${encodeURIComponent(data.mapQuery ?? data.destination)}&output=embed&z=13`

  const mapsLink = `https://www.google.com/maps/search/${encodeURIComponent(data.mapQuery ?? data.destination)}`

  const imageItems = (data.imagePrompts ?? []).map((prompt, i) => ({
    prompt,
    seed: i + 10,
    label: ['Famous Landmark', 'Street Scene', 'Local Food', 'Nature & Scenery', 'Accommodation', 'Sunset View'][i] ?? `Photo ${i + 1}`,
  }))

  const facts = [
    { icon: '🌐', label: 'Country',   value: data.country },
    { icon: '🗺️', label: 'Region',    value: data.region },
    { icon: '🕐', label: 'Timezone',  value: data.timezone },
    { icon: '💬', label: 'Language',  value: data.language },
    { icon: '💰', label: 'Currency',  value: data.currency },
    { icon: '📅', label: 'Best Time', value: data.bestTime },
    { icon: '🌤️', label: 'Climate',   value: data.climate },
    { icon: '👥', label: 'Population',value: data.population },
  ].filter(f => f.value)

  return (
    <div className="mt-8 border-t border-gray-100 pt-8 space-y-8">

      {/* Photo Gallery */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            📸 <span>{data.destination}</span>
            <span className="text-xs font-normal text-gray-400">· AI travel photos</span>
          </h2>
        </div>
        {/* Masonry-style grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3" style={{ gridAutoRows: '180px' }}>
          {imageItems.slice(0, 5).map((img, i) => (
            <TravelImage
              key={i}
              prompt={img.prompt}
              seed={img.seed}
              label={img.label}
              className={`cursor-pointer hover:ring-2 hover:ring-violet-400 hover:ring-offset-2 transition-all ${i === 0 ? 'row-span-2' : ''}`}
            />
          ))}
          {/* 6th image with "View all" overlay */}
          {imageItems[5] && (
            <div className="relative overflow-hidden rounded-2xl bg-gray-100 cursor-pointer hover:ring-2 hover:ring-violet-400 hover:ring-offset-2 transition-all"
              onClick={() => setActiveImg(imageItems[5])}>
              <TravelImage prompt={imageItems[5].prompt} seed={imageItems[5].seed} label={imageItems[5].label} className="w-full h-full" />
            </div>
          )}
        </div>
      </div>

      {/* Map + Quick Facts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Map */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              🗺️ Map — {data.destination}
            </h3>
            <a href={mapsLink} target="_blank" rel="noopener noreferrer"
              className="text-xs text-violet-600 hover:underline font-medium flex items-center gap-1">
              Open in Google Maps ↗
            </a>
          </div>
          <div className="relative" style={{ height: 360 }}>
            {!mapLoaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center gap-2">
                  <svg className="w-8 h-8 animate-spin text-gray-300" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  <span className="text-xs text-gray-400">Loading map…</span>
                </div>
              </div>
            )}
            <iframe
              src={mapSrc}
              className="w-full h-full border-0"
              style={{ opacity: mapLoaded ? 1 : 0, transition: 'opacity 0.5s' }}
              onLoad={() => setMapLoaded(true)}
              title={`Map of ${data.destination}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        {/* Quick Facts */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Known for */}
          {data.knownFor?.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <h3 className="font-semibold text-gray-800 mb-3">✨ Known For</h3>
              <div className="flex flex-wrap gap-2">
                {data.knownFor.map((k, i) => (
                  <span key={i} className="px-3 py-1 bg-violet-50 text-violet-700 rounded-full text-xs font-medium border border-violet-100">
                    {k}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Facts grid */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <h3 className="font-semibold text-gray-800 mb-3">📋 Quick Facts</h3>
            <div className="space-y-2.5">
              {facts.map((f, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="text-base flex-shrink-0 mt-0.5">{f.icon}</span>
                  <div className="min-w-0">
                    <p className="text-xs text-gray-400 font-medium">{f.label}</p>
                    <p className="text-sm text-gray-700 font-medium leading-snug">{f.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Must-Visit Places */}
      {data.mustVisit?.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">📍 Must-Visit Places</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.mustVisit.map((place, i) => (
              <a
                key={i}
                href={`https://www.google.com/maps/search/${encodeURIComponent(place.name + ' ' + data.destination)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3 p-4 bg-white rounded-2xl border border-gray-100 hover:border-violet-200 hover:shadow-md transition-all group shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center text-xl flex-shrink-0 group-hover:bg-violet-100 transition-colors">
                  {placeIcon(place.type)}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 text-sm group-hover:text-violet-700 transition-colors">{place.name}</p>
                  <p className="text-xs text-violet-500 font-medium mt-0.5">{place.type}</p>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed line-clamp-2">{place.description}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox */}
      {activeImg && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveImg(null)}>
          <div className="relative max-w-3xl w-full rounded-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={pollinationsUrl(activeImg.prompt, activeImg.seed, 1200, 800)}
              alt={activeImg.label} className="w-full h-auto" />
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 p-4">
              <p className="text-white font-medium">{activeImg.label}</p>
            </div>
            <button onClick={() => setActiveImg(null)}
              className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/70 transition-colors">✕</button>
          </div>
        </div>
      )}
    </div>
  )
}
