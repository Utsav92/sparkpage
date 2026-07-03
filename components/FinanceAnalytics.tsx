'use client'
import { useEffect, useRef, useState } from 'react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, BarChart, Bar, ReferenceLine, Cell,
} from 'recharts'

interface Asset { name: string; ticker: string; category: string; description: string }
interface Metrics {
  price: string; currency: string; change24h: number; change7d: number; change30d: number
  marketCap: string; volume24h: string; high52w: string; low52w: string
  pe: string | null; dividendYield: string | null; beta: string | null
}
interface PricePoint { period: string; price: number; volume: number; ma20: number }
interface Signal { indicator: string; value: string; signal: 'buy' | 'sell' | 'neutral'; description: string }
interface Sentiment {
  overall: number; fearGreed: number; bullishPercent: number; analystRating: string
  priceTargetLow: string; priceTargetAvg: string; priceTargetHigh: string
}
interface Peer { name: string; change30d: number; marketCap: number }
interface KeyEvent { date: string; event: string; impact: 'positive' | 'negative' | 'neutral' }
interface FinanceData {
  asset: Asset; currentMetrics: Metrics; priceHistory: PricePoint[]
  technicalSignals: Signal[]; sentiment: Sentiment; comparison: Peer[]; keyEvents: KeyEvent[]
}

const GREEN  = '#10b981'
const RED    = '#ef4444'
const VIOLET = '#7c3aed'
const MUTED  = '#6b7280'

function pct(n: number) {
  const sign = n >= 0 ? '+' : ''
  return `${sign}${n?.toFixed(2)}%`
}
function signColor(n: number) { return n >= 0 ? GREEN : RED }

function MetricCard({ label, value, sub, subColor }: { label: string; value: string; sub?: string; subColor?: string }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
      <p className="text-xs text-gray-400 font-medium mb-1">{label}</p>
      <p className="text-lg font-bold text-gray-900 truncate">{value}</p>
      {sub && <p className="text-xs font-semibold mt-0.5" style={{ color: subColor }}>{sub}</p>}
    </div>
  )
}

function SignalBadge({ signal }: { signal: string }) {
  const cfg = {
    buy:     { bg: '#d1fae5', color: '#065f46', label: 'BUY' },
    sell:    { bg: '#fee2e2', color: '#991b1b', label: 'SELL' },
    neutral: { bg: '#f3f4f6', color: '#374151', label: 'NEUTRAL' },
  }[signal] ?? { bg: '#f3f4f6', color: '#374151', label: signal.toUpperCase() }
  return (
    <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: cfg.bg, color: cfg.color }}>
      {cfg.label}
    </span>
  )
}

function GaugeArc({ value, label, color }: { value: number; label: string; color: string }) {
  // Simple SVG semicircle gauge
  const r = 54, cx = 70, cy = 70
  const start = Math.PI, end = 0
  const angle = start + (value / 100) * (end - start + Math.PI) // 0..100 → π..2π arc
  const x2 = cx + r * Math.cos(Math.PI + (value / 100) * Math.PI)
  const y2 = cy + r * Math.sin(Math.PI + (value / 100) * Math.PI)
  const d = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`
  const dFill = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${x2} ${y2}`

  const lvl = value < 25 ? 'Extreme Fear' : value < 40 ? 'Fear' : value < 60 ? 'Neutral' : value < 75 ? 'Greed' : 'Extreme Greed'

  return (
    <div className="flex flex-col items-center">
      <svg width="140" height="80" viewBox="0 0 140 80">
        <path d={d} fill="none" stroke="#e5e7eb" strokeWidth="14" strokeLinecap="round" />
        <path d={dFill} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" />
        <text x="70" y="68" textAnchor="middle" fontSize="22" fontWeight="bold" fill={color}>{value}</text>
      </svg>
      <p className="text-xs font-semibold text-gray-600">{lvl}</p>
      <p className="text-xs text-gray-400 mt-0.5">{label}</p>
    </div>
  )
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-gray-900 text-white rounded-xl px-3 py-2 text-xs shadow-xl">
      <p className="font-semibold mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.name === 'ma20' ? '#f59e0b' : '#818cf8' }}>
          {p.name === 'volume' ? `Vol: ${p.value.toLocaleString()}` : `$${p.value.toLocaleString()}`}
        </p>
      ))}
    </div>
  )
}

export default function FinanceAnalytics({ query, sparkContent }: { query: string; sparkContent: string }) {
  const [loading, setLoading] = useState(false)
  const [data, setData]       = useState<FinanceData | null>(null)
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
      const res = await fetch('/api/finance-analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, sparkContent }),
      })
      setData(await res.json())
    } catch { setError('Failed to generate analytics') }
    finally  { setLoading(false) }
  }

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-28 gap-5">
      <div className="text-5xl animate-pulse">📈</div>
      <p className="text-gray-600 font-semibold text-lg">Generating analytics…</p>
      <p className="text-gray-400 text-sm">Building charts · Analysing signals · Computing sentiment</p>
    </div>
  )
  if (error) return <div className="p-5 bg-red-50 rounded-2xl text-red-600 text-sm text-center">{error}</div>
  if (!data)  return null

  const { asset, currentMetrics: m, priceHistory, technicalSignals, sentiment, comparison, keyEvents } = data
  const priceUp = m.change24h >= 0

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-xl font-bold text-emerald-700">
              {asset.ticker?.slice(0, 2)}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{asset.name}
                <span className="ml-2 text-sm font-semibold text-gray-400">{asset.ticker}</span>
              </h2>
              <p className="text-sm text-gray-500">{asset.category} · {asset.description}</p>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="text-3xl font-extrabold text-gray-900">${m.price}</p>
          <p className="text-sm font-semibold mt-0.5" style={{ color: signColor(m.change24h) }}>
            {pct(m.change24h)} today
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            7d: <span style={{ color: signColor(m.change7d) }}>{pct(m.change7d)}</span>
            &nbsp;· 30d: <span style={{ color: signColor(m.change30d) }}>{pct(m.change30d)}</span>
          </p>
        </div>
      </div>

      {/* Key metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <MetricCard label="Market Cap"     value={m.marketCap}     />
        <MetricCard label="Volume (24h)"   value={m.volume24h}     />
        <MetricCard label="52W High"       value={`$${m.high52w}`} />
        <MetricCard label="52W Low"        value={`$${m.low52w}`}  />
        {m.pe             && <MetricCard label="P/E Ratio"      value={m.pe}             />}
        {m.dividendYield  && <MetricCard label="Dividend Yield" value={m.dividendYield}  />}
        {m.beta           && <MetricCard label="Beta"           value={m.beta}           />}
        <MetricCard label="Rating" value={sentiment.analystRating}
          subColor={sentiment.analystRating.includes('Buy') ? GREEN : sentiment.analystRating === 'Hold' ? MUTED : RED} />
      </div>

      {/* Price chart + Sentiment gauges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Price & Volume chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">Price History · 12 Months</h3>
            <div className="flex items-center gap-3 text-xs text-gray-400">
              <span className="flex items-center gap-1"><span className="inline-block w-3 h-0.5 bg-indigo-500"/>Price</span>
              <span className="flex items-center gap-1"><span className="inline-block w-3 h-0.5 bg-amber-400"/>MA20</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={priceHistory} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={priceUp ? '#6366f1' : '#ef4444'} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={priceUp ? '#6366f1' : '#ef4444'} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="period" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false}
                tickFormatter={v => `$${(v/1000).toFixed(0)}k`} width={48} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="price" stroke={priceUp ? '#6366f1' : '#ef4444'}
                strokeWidth={2.5} fill="url(#priceGrad)" dot={false} />
              <Area type="monotone" dataKey="ma20" stroke="#f59e0b" strokeWidth={1.5}
                strokeDasharray="4 2" fill="none" dot={false} />
            </AreaChart>
          </ResponsiveContainer>

          {/* Volume bars */}
          <div className="mt-2">
            <p className="text-xs text-gray-400 mb-1">Volume</p>
            <ResponsiveContainer width="100%" height={55}>
              <BarChart data={priceHistory} margin={{ top: 0, right: 5, left: 0, bottom: 0 }}>
                <XAxis dataKey="period" hide />
                <YAxis hide />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="volume" radius={[2, 2, 0, 0]}>
                  {priceHistory.map((_, i) => (
                    <Cell key={i} fill={priceHistory[i].price >= (priceHistory[i - 1]?.price ?? 0) ? '#10b98166' : '#ef444466'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sentiment panel */}
        <div className="flex flex-col gap-4">
          {/* Gauges */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-semibold text-gray-800 mb-4">Market Sentiment</h3>
            <div className="flex justify-around">
              <GaugeArc value={sentiment.fearGreed}    label="Fear & Greed" color={sentiment.fearGreed > 50 ? GREEN : RED} />
              <GaugeArc value={sentiment.bullishPercent} label="Bullish %" color={VIOLET} />
            </div>
          </div>

          {/* Price targets */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-semibold text-gray-800 mb-4">Analyst Price Targets</h3>
            <div className="space-y-2.5">
              {[
                { label: 'High', value: sentiment.priceTargetHigh, color: GREEN },
                { label: 'Average', value: sentiment.priceTargetAvg, color: VIOLET },
                { label: 'Low', value: sentiment.priceTargetLow, color: RED },
              ].map(t => (
                <div key={t.label} className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">{t.label}</span>
                  <span className="text-sm font-bold" style={{ color: t.color }}>${t.value}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-gray-100">
                <div className="relative h-2 bg-gray-100 rounded-full">
                  <div className="absolute h-full rounded-full" style={{
                    background: `linear-gradient(to right, ${RED}, ${VIOLET}, ${GREEN})`, width: '100%'
                  }} />
                  <div className="absolute w-3 h-3 rounded-full bg-white border-2 border-gray-800 top-1/2 -translate-y-1/2"
                    style={{ left: '50%', transform: 'translate(-50%, -50%)' }} title={`Current: $${m.price}`} />
                </div>
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>Low</span><span>Current</span><span>High</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Competitor comparison + Technical signals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Peer comparison */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-4">30-Day Performance vs Peers</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={comparison} layout="vertical" margin={{ top: 0, right: 60, left: 0, bottom: 0 }}>
              <XAxis type="number" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false}
                tickFormatter={v => `${v > 0 ? '+' : ''}${v}%`} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: '#374151' }} tickLine={false} width={70} />
              <Tooltip formatter={(v: number) => `${v > 0 ? '+' : ''}${v.toFixed(1)}%`} />
              <ReferenceLine x={0} stroke="#e5e7eb" />
              <Bar dataKey="change30d" radius={[0, 4, 4, 0]}>
                {comparison.map((c, i) => (
                  <Cell key={i} fill={c.change30d >= 0 ? '#10b98199' : '#ef444499'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Technical signals */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Technical Signals</h3>
          <div className="space-y-2.5">
            {technicalSignals.map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <SignalBadge signal={s.signal} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">{s.indicator}</span>
                    <span className="text-sm text-gray-500 font-mono">{s.value}</span>
                  </div>
                  <p className="text-xs text-gray-400 truncate">{s.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Overall signal summary */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            {(() => {
              const buys    = technicalSignals.filter(s => s.signal === 'buy').length
              const sells   = technicalSignals.filter(s => s.signal === 'sell').length
              const neutral = technicalSignals.filter(s => s.signal === 'neutral').length
              const total   = technicalSignals.length
              return (
                <div>
                  <p className="text-xs text-gray-400 mb-2">Signal summary ({total} indicators)</p>
                  <div className="flex h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 transition-all" style={{ width: `${buys/total*100}%` }} title={`Buy: ${buys}`} />
                    <div className="bg-gray-300"                   style={{ width: `${neutral/total*100}%` }} title={`Neutral: ${neutral}`} />
                    <div className="bg-red-500 transition-all"     style={{ width: `${sells/total*100}%` }} title={`Sell: ${sells}`} />
                  </div>
                  <div className="flex justify-between text-xs mt-1">
                    <span className="text-emerald-600 font-medium">{buys} Buy</span>
                    <span className="text-gray-400">{neutral} Neutral</span>
                    <span className="text-red-500 font-medium">{sells} Sell</span>
                  </div>
                </div>
              )
            })()}
          </div>
        </div>
      </div>

      {/* Key events */}
      {keyEvents?.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Key Market Events</h3>
          <div className="relative pl-5 border-l-2 border-gray-100 space-y-4">
            {keyEvents.map((e, i) => (
              <div key={i} className="relative">
                <div className="absolute -left-[23px] w-3 h-3 rounded-full border-2 border-white"
                  style={{ background: e.impact === 'positive' ? GREEN : e.impact === 'negative' ? RED : MUTED }} />
                <p className="text-xs text-gray-400 font-medium">{e.date}</p>
                <p className="text-sm text-gray-700 mt-0.5">{e.event}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="text-xs text-gray-400 text-center pb-2">
        ⚠ AI-simulated data for educational purposes only · Not financial advice
      </p>
    </div>
  )
}
