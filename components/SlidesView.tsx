'use client'
import { useCallback, useEffect, useRef, useState } from 'react'

/* ─── Types ─────────────────────────────────────────────── */
interface Theme { primary: string; dark: string; light: string }

interface HeroSlide     { type:'hero';     badge?:string; emoji?:string; title:string; subtitle?:string }
interface BulletsSlide  { type:'bullets';  title:string; icon?:string; points:{icon?:string;text:string;detail?:string}[] }
interface CardsSlide    { type:'cards';    title:string; cards:{icon?:string;title:string;text:string}[] }
interface StatsSlide    { type:'stats';    title:string; subtitle?:string; stats:{value:string;label:string;icon?:string;trend?:string}[] }
interface TwoColSlide   { type:'two-col';  title:string; left:{heading:string;icon?:string;color?:string;points:string[]}; right:{heading:string;icon?:string;color?:string;points:string[]} }
interface TimelineSlide { type:'timeline'; title:string; steps:{number:string;title:string;text:string}[] }
interface QuoteSlide    { type:'quote';    text:string; source?:string; role?:string; emoji?:string }
interface BigTextSlide  { type:'bigtext';  label?:string; headline:string; body?:string }
interface SummarySlide  { type:'summary';  title:string; takeaways:{icon?:string;text:string;detail?:string}[]; cta?:string }

type Slide = HeroSlide|BulletsSlide|CardsSlide|StatsSlide|TwoColSlide|TimelineSlide|QuoteSlide|BigTextSlide|SummarySlide

interface SlideData { title:string; theme:Theme; slides:Slide[] }

/* ─── Slide renderers ────────────────────────────────────── */

function HeroSlide({ s, t }: { s:HeroSlide; t:Theme }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-16 py-10 overflow-hidden"
      style={{ background: `linear-gradient(135deg, ${t.dark} 0%, ${t.primary}cc 100%)` }}>
      {/* Decorative orbs */}
      <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full opacity-20 blur-3xl" style={{ background: t.primary }} />
      <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full opacity-15 blur-2xl" style={{ background: '#ffffff' }} />
      <div className="absolute top-6 left-8 flex gap-2">
        {[...Array(3)].map((_,i) => <div key={i} className="w-2 h-2 rounded-full bg-white/20" />)}
      </div>

      {s.badge && (
        <div className="px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-6 border border-white/20 backdrop-blur-sm"
          style={{ background:'rgba(255,255,255,0.1)', color:'rgba(255,255,255,0.85)' }}>
          {s.badge}
        </div>
      )}
      {s.emoji && <div className="text-6xl mb-5 drop-shadow-lg">{s.emoji}</div>}
      <h1 className="text-5xl font-extrabold text-white leading-tight mb-4 max-w-2xl drop-shadow-lg">{s.title}</h1>
      {s.subtitle && <p className="text-lg text-white/70 max-w-xl leading-relaxed">{s.subtitle}</p>}

      {/* Bottom dots */}
      <div className="absolute bottom-6 inset-x-0 flex justify-center gap-2">
        {[...Array(5)].map((_,i) => <div key={i} className="w-1.5 h-1.5 rounded-full bg-white/20" />)}
      </div>
    </div>
  )
}

function BulletsSlide({ s, t }: { s:BulletsSlide; t:Theme }) {
  return (
    <div className="absolute inset-0 flex flex-col p-12 bg-white">
      <div className="h-1 w-12 rounded-full mb-5" style={{ background: t.primary }} />
      <div className="flex items-center gap-3 mb-6">
        {s.icon && <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: t.light }}>{s.icon}</div>}
        <h2 className="text-2xl font-extrabold text-gray-900">{s.title}</h2>
      </div>
      <div className="flex-1 flex flex-col justify-center gap-3">
        {s.points?.slice(0,4).map((p,i) => (
          <div key={i} className="flex items-start gap-4 px-4 py-3 rounded-2xl border border-gray-100 hover:border-opacity-100 transition-colors"
            style={{ borderColor:`${t.primary}30`, background:`${t.light}` }}>
            <span className="text-xl flex-shrink-0 mt-0.5">{p.icon ?? '•'}</span>
            <div className="min-w-0">
              <p className="font-semibold text-gray-900 leading-snug">{p.text}</p>
              {p.detail && <p className="text-sm text-gray-500 mt-0.5 leading-relaxed">{p.detail}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function CardsSlide({ s, t }: { s:CardsSlide; t:Theme }) {
  return (
    <div className="absolute inset-0 flex flex-col p-10" style={{ background:'#f8fafc' }}>
      <div className="flex items-center gap-2 mb-6">
        <div className="w-1 h-6 rounded-full" style={{ background: t.primary }} />
        <h2 className="text-2xl font-extrabold text-gray-900">{s.title}</h2>
      </div>
      <div className="flex-1 grid grid-cols-3 gap-4">
        {s.cards?.slice(0,3).map((c,i) => (
          <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col relative overflow-hidden group">
            {/* Top accent */}
            <div className="absolute top-0 inset-x-0 h-1 rounded-t-2xl" style={{ background: t.primary }} />
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 mt-1"
              style={{ background: t.light }}>
              {c.icon ?? '✦'}
            </div>
            <h3 className="font-bold text-gray-900 text-base mb-2">{c.title}</h3>
            <p className="text-sm text-gray-500 leading-relaxed flex-1">{c.text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function StatsSlide({ s, t }: { s:StatsSlide; t:Theme }) {
  function trendColor(tr?:string) { return tr==='up'?'#10b981':tr==='down'?'#ef4444':'#94a3b8' }
  function trendIcon(tr?:string)  { return tr==='up'?'↑':tr==='down'?'↓':'→' }
  return (
    <div className="absolute inset-0 flex flex-col p-10" style={{ background: t.dark }}>
      {/* Grid dots background */}
      <div className="absolute inset-0 opacity-5"
        style={{ backgroundImage:`radial-gradient(${t.primary} 1px, transparent 1px)`, backgroundSize:'32px 32px' }} />
      <div className="relative">
        <h2 className="text-2xl font-extrabold text-white mb-1">{s.title}</h2>
        {s.subtitle && <p className="text-sm text-white/50 mb-2">{s.subtitle}</p>}
        <div className="w-10 h-0.5 rounded-full mb-6" style={{ background: t.primary }} />
      </div>
      <div className="flex-1 grid grid-cols-4 gap-4 relative">
        {s.stats?.slice(0,4).map((st,i) => (
          <div key={i} className="flex flex-col items-center justify-center rounded-2xl p-5 border relative overflow-hidden"
            style={{ borderColor:`${t.primary}25`, background:`${t.primary}12` }}>
            <div className="absolute inset-0 opacity-5 blur-xl rounded-2xl" style={{ background: t.primary }} />
            {st.icon && <div className="text-2xl mb-2 relative">{st.icon}</div>}
            <div className="text-4xl font-extrabold relative leading-none mb-1" style={{ color: t.primary }}>{st.value}</div>
            <div className="text-sm font-semibold mb-1.5 relative" style={{ color: trendColor(st.trend) }}>
              {trendIcon(st.trend)}
            </div>
            <p className="text-xs text-white/55 text-center relative leading-snug">{st.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function TwoColSlide({ s, t }: { s:TwoColSlide; t:Theme }) {
  const lColor = s.left.color  ?? t.primary
  const rColor = s.right.color ?? '#64748b'
  return (
    <div className="absolute inset-0 flex flex-col p-10 bg-white">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-1 h-6 rounded-full" style={{ background: t.primary }} />
        <h2 className="text-2xl font-extrabold text-gray-900">{s.title}</h2>
      </div>
      <div className="flex-1 grid grid-cols-2 gap-6">
        {[{col:s.left,color:lColor},{col:s.right,color:rColor}].map(({col,color},ci) => (
          <div key={ci} className="rounded-2xl p-5 border" style={{ borderColor:`${color}30`, background:`${color}08` }}>
            <div className="flex items-center gap-2 mb-4">
              {col.icon && <span className="text-2xl">{col.icon}</span>}
              <h3 className="font-extrabold text-gray-900 text-lg">{col.heading}</h3>
            </div>
            <ul className="space-y-2.5">
              {col.points?.slice(0,4).map((p,i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5"
                    style={{ background: color }}>
                    {i+1}
                  </div>
                  <span className="text-gray-700 leading-relaxed">{p}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

function TimelineSlide({ s, t }: { s:TimelineSlide; t:Theme }) {
  return (
    <div className="absolute inset-0 flex flex-col p-10 bg-white">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-1 h-6 rounded-full" style={{ background: t.primary }} />
        <h2 className="text-2xl font-extrabold text-gray-900">{s.title}</h2>
      </div>
      <div className="flex-1 flex flex-col justify-center">
        <div className="relative pl-10">
          {/* Vertical line */}
          <div className="absolute left-4 top-3 bottom-3 w-0.5 rounded-full" style={{ background:`${t.primary}30` }} />
          <div className="space-y-4">
            {s.steps?.slice(0,5).map((step,i) => (
              <div key={i} className="flex items-start gap-5 relative">
                <div className="absolute -left-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold text-white shadow-md flex-shrink-0 z-10"
                  style={{ background: t.primary }}>
                  {step.number ?? String(i+1).padStart(2,'0')}
                </div>
                <div className="flex-1 pb-1">
                  <h4 className="font-bold text-gray-900 text-sm">{step.title}</h4>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function QuoteSlide({ s, t }: { s:QuoteSlide; t:Theme }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-16 overflow-hidden"
      style={{ background:`linear-gradient(150deg, ${t.dark} 0%, ${t.primary}99 100%)` }}>
      <div className="absolute -top-10 -left-10 w-60 h-60 rounded-full opacity-10 blur-3xl" style={{ background:'#fff' }} />
      {/* Big quotation mark */}
      <div className="text-9xl font-serif leading-none mb-2 opacity-20 text-white select-none">"</div>
      <p className="text-2xl font-semibold text-white leading-relaxed mb-6 max-w-2xl -mt-8 relative z-10">
        {s.text}
      </p>
      {(s.source || s.role) && (
        <div className="flex flex-col items-center gap-1 relative z-10">
          <div className="w-12 h-px bg-white/30 mb-2" />
          {s.source && <p className="text-white font-semibold text-sm">{s.source}</p>}
          {s.role   && <p className="text-white/55 text-xs">{s.role}</p>}
        </div>
      )}
    </div>
  )
}

function BigTextSlide({ s, t }: { s:BigTextSlide; t:Theme }) {
  return (
    <div className="absolute inset-0 flex flex-col justify-center px-16 bg-white overflow-hidden">
      <div className="absolute right-0 inset-y-0 w-2 rounded-l-xl" style={{ background: t.primary }} />
      {s.label && (
        <div className="text-xs font-bold uppercase tracking-widest mb-5 px-3 py-1 rounded-full self-start"
          style={{ color: t.primary, background: t.light }}>
          {s.label}
        </div>
      )}
      <h1 className="text-5xl font-extrabold text-gray-900 leading-tight mb-5 max-w-xl">{s.headline}</h1>
      {s.body && <p className="text-lg text-gray-500 leading-relaxed max-w-lg">{s.body}</p>}
    </div>
  )
}

function SummarySlide({ s, t }: { s:SummarySlide; t:Theme }) {
  return (
    <div className="absolute inset-0 flex flex-col p-10" style={{ background: t.dark }}>
      <div className="absolute inset-0 opacity-5"
        style={{ backgroundImage:`radial-gradient(${t.primary} 1px, transparent 1px)`, backgroundSize:'28px 28px' }} />
      <div className="relative">
        <div className="text-xs font-bold uppercase tracking-widest mb-2 px-3 py-1 rounded-full self-start inline-block"
          style={{ color: t.primary, background:`${t.primary}20` }}>
          Summary
        </div>
        <h2 className="text-3xl font-extrabold text-white mb-6">{s.title ?? 'Key Takeaways'}</h2>
      </div>
      <div className="flex-1 flex flex-col justify-center gap-4 relative">
        {s.takeaways?.slice(0,4).map((tk,i) => (
          <div key={i} className="flex items-start gap-4 px-5 py-3.5 rounded-2xl border border-white/8"
            style={{ background:`${t.primary}15` }}>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-extrabold text-white flex-shrink-0"
              style={{ background: t.primary }}>
              {i+1}
            </div>
            <div>
              <p className="font-semibold text-white leading-snug">{tk.text}</p>
              {tk.detail && <p className="text-xs text-white/55 mt-0.5">{tk.detail}</p>}
            </div>
          </div>
        ))}
      </div>
      {s.cta && (
        <div className="relative mt-5 pt-4 border-t border-white/10">
          <p className="text-sm text-white/50 text-center">{s.cta}</p>
        </div>
      )}
    </div>
  )
}

function SlideRenderer({ slide, theme }: { slide:Slide; theme:Theme }) {
  switch (slide.type) {
    case 'hero':     return <HeroSlide     s={slide} t={theme} />
    case 'bullets':  return <BulletsSlide  s={slide} t={theme} />
    case 'cards':    return <CardsSlide    s={slide} t={theme} />
    case 'stats':    return <StatsSlide    s={slide} t={theme} />
    case 'two-col':  return <TwoColSlide   s={slide} t={theme} />
    case 'timeline': return <TimelineSlide s={slide} t={theme} />
    case 'quote':    return <QuoteSlide    s={slide} t={theme} />
    case 'bigtext':  return <BigTextSlide  s={slide} t={theme} />
    case 'summary':  return <SummarySlide  s={slide} t={theme} />
    default:         return <BulletsSlide  s={slide as BulletsSlide} t={theme} />
  }
}

/* ─── Mini thumbnail ─────────────────────────────────────── */
function SlideThumbnail({ slide, theme, active, onClick }: { slide:Slide; theme:Theme; active:boolean; onClick:()=>void }) {
  const bgMap: Record<string,string> = {
    hero: theme.dark, stats: theme.dark, quote: theme.dark, summary: theme.dark,
  }
  const bg = bgMap[slide.type] ?? '#f8fafc'
  const title = (slide as {title?:string}).title ?? (slide as {headline?:string}).headline ?? (slide as {text?:string}).text ?? slide.type
  return (
    <button onClick={onClick}
      className={`flex-shrink-0 flex flex-col gap-1.5 px-3 py-2.5 rounded-xl border text-left transition-all w-28 ${
        active ? 'border-transparent shadow-md scale-105' : 'border-gray-200 hover:border-gray-300 opacity-60 hover:opacity-90'
      }`}
      style={active ? { borderColor: theme.primary, background: `${theme.primary}12` } : {}}>
      {/* Mini slide preview */}
      <div className="w-full rounded-lg overflow-hidden flex-shrink-0" style={{ height: 42, background: bg }}>
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-8 h-0.5 rounded-full" style={{ background: bgMap[slide.type] ? `${theme.primary}80` : `${theme.primary}50` }} />
        </div>
      </div>
      <p className="text-xs font-medium truncate" style={{ color: active ? theme.primary : '#6b7280' }}>
        {title}
      </p>
    </button>
  )
}

/* ─── Main component ─────────────────────────────────────── */
export default function SlidesView({ query, sparkContent }: { query:string; sparkContent:string }) {
  const [loading, setLoading] = useState(false)
  const [data, setData]       = useState<SlideData|null>(null)
  const [current, setCurrent] = useState(0)
  const [error, setError]     = useState('')
  const [fullscreen, setFullscreen] = useState(false)
  const generated = useRef(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (generated.current) return
    generated.current = true
    generate()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  async function generate() {
    setLoading(true)
    try {
      const res = await fetch('/api/slides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, sparkContent }),
      })
      const json = await res.json()
      setData(json)
      setCurrent(0)
    } catch { setError('Failed to generate slides') }
    finally  { setLoading(false) }
  }

  const prev = useCallback(() => setCurrent(c => Math.max(0, c-1)), [])
  const next = useCallback(() => setData(d => { setCurrent(c => d ? Math.min(d.slides.length-1, c+1) : c); return d }), [])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key==='ArrowRight'||e.key==='ArrowDown') next()
      if (e.key==='ArrowLeft' ||e.key==='ArrowUp')   prev()
      if (e.key==='Escape') setFullscreen(false)
      if (e.key==='f'||e.key==='F') setFullscreen(f=>!f)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev])

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-28 gap-5">
      <div className="relative">
        <div className="w-20 h-20 rounded-2xl animate-pulse" style={{ background:'linear-gradient(135deg,#6366f1,#7c3aed)' }} />
        <div className="absolute inset-0 flex items-center justify-center text-3xl">📊</div>
      </div>
      <p className="text-gray-700 font-semibold text-lg">Building your presentation…</p>
      <p className="text-gray-400 text-sm">Designing slides with Gamma-style layouts</p>
    </div>
  )
  if (error) return <div className="p-5 bg-red-50 rounded-2xl text-red-600 text-sm text-center">{error}</div>
  if (!data)  return null

  const slide  = data.slides[current]
  const theme  = { primary:'#7c3aed', dark:'#0f172a', light:'#f5f3ff', ...data.theme }
  const total  = data.slides.length

  const SlideCanvas = (
    <div className="relative w-full rounded-3xl overflow-hidden shadow-2xl" style={{ aspectRatio:'16/9' }}>
      <SlideRenderer slide={slide} theme={theme} />
      {/* Slide number */}
      <div className="absolute bottom-3.5 right-4 text-xs font-mono text-white/30 select-none">
        {current+1} / {total}
      </div>
      {/* Fullscreen toggle */}
      <button
        onClick={() => setFullscreen(f=>!f)}
        className="absolute top-3 right-3 w-8 h-8 rounded-lg bg-black/20 backdrop-blur-sm text-white/60 hover:text-white hover:bg-black/40 flex items-center justify-center text-sm transition-all"
        title="Fullscreen (F)">
        {fullscreen ? '⊠' : '⊞'}
      </button>
    </div>
  )

  return (
    <>
      {/* Fullscreen overlay */}
      {fullscreen && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4"
          onClick={e => { if (e.target===e.currentTarget) setFullscreen(false) }}>
          <div className="w-full max-w-6xl">
            {SlideCanvas}
            <div className="flex items-center justify-center gap-6 mt-6">
              <button onClick={prev} disabled={current===0}
                className="px-6 py-2.5 rounded-xl bg-white/10 text-white font-medium text-sm hover:bg-white/20 disabled:opacity-30 transition-all">
                ← Prev
              </button>
              <div className="flex gap-1.5">
                {data.slides.map((_,i) => (
                  <button key={i} onClick={()=>setCurrent(i)}
                    className="rounded-full transition-all flex-shrink-0"
                    style={i===current
                      ? { width:24, height:8, background:theme.primary }
                      : { width:8, height:8, background:'rgba(255,255,255,0.3)' }} />
                ))}
              </div>
              <button onClick={next} disabled={current===total-1}
                className="px-6 py-2.5 rounded-xl bg-white/10 text-white font-medium text-sm hover:bg-white/20 disabled:opacity-30 transition-all">
                Next →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Normal view */}
      <div className="max-w-4xl mx-auto" ref={containerRef}>
        {SlideCanvas}

        {/* Controls */}
        <div className="flex items-center gap-4 mt-4">
          <button onClick={prev} disabled={current===0}
            className="px-5 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-600 font-medium text-sm hover:bg-gray-50 disabled:opacity-30 transition-all shadow-sm">
            ← Prev
          </button>
          <div className="flex-1 flex items-center justify-center gap-1.5 overflow-x-auto">
            {data.slides.map((_,i) => (
              <button key={i} onClick={()=>setCurrent(i)}
                className="rounded-full transition-all flex-shrink-0"
                style={i===current
                  ? { width:24, height:8, background:theme.primary }
                  : { width:8, height:8, background:'#e2e8f0' }} />
            ))}
          </div>
          <button onClick={next} disabled={current===total-1}
            className="px-5 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-600 font-medium text-sm hover:bg-gray-50 disabled:opacity-30 transition-all shadow-sm">
            Next →
          </button>
        </div>

        {/* Thumbnail strip */}
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
          {data.slides.map((s,i) => (
            <SlideThumbnail key={i} slide={s} theme={theme} active={i===current} onClick={()=>setCurrent(i)} />
          ))}
        </div>

        <p className="text-center text-xs text-gray-400 mt-3">← → arrow keys · F for fullscreen</p>
      </div>
    </>
  )
}
