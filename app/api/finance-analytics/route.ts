import { NextRequest } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(req: NextRequest) {
  const { query, sparkContent } = await req.json()

  const res = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are a financial data analyst. Generate realistic, detailed financial analytics as JSON for the given topic.
Return ONLY valid JSON matching this schema exactly:

{
  "asset": {
    "name": "string",
    "ticker": "string (e.g. BTC, AAPL, SPY)",
    "category": "string (Cryptocurrency | Stock | ETF | Index | Commodity | Forex)",
    "description": "string (1 sentence)"
  },
  "currentMetrics": {
    "price": "string (formatted, e.g. 43,250 or 182.45)",
    "currency": "USD",
    "change24h": "number (percent, e.g. 2.3 or -1.5)",
    "change7d": "number",
    "change30d": "number",
    "marketCap": "string (e.g. 847B or 2.9T or 45.2M)",
    "volume24h": "string (e.g. 28.4B)",
    "high52w": "string",
    "low52w": "string",
    "pe": "string or null",
    "dividendYield": "string or null",
    "beta": "string or null"
  },
  "priceHistory": [
    { "period": "string (e.g. Jul '24)", "price": number, "volume": number, "ma20": number }
  ],
  "technicalSignals": [
    { "indicator": "string", "value": "string", "signal": "buy | sell | neutral", "description": "string" }
  ],
  "sentiment": {
    "overall": number (0-100),
    "fearGreed": number (0-100),
    "bullishPercent": number (0-100),
    "analystRating": "Strong Buy | Buy | Hold | Sell | Strong Sell",
    "priceTargetLow": "string",
    "priceTargetAvg": "string",
    "priceTargetHigh": "string"
  },
  "comparison": [
    { "name": "string", "change30d": number, "marketCap": number (in billions) }
  ],
  "keyEvents": [
    { "date": "string", "event": "string", "impact": "positive | negative | neutral" }
  ]
}

Rules:
- priceHistory must have exactly 12 monthly entries (last 12 months, oldest first)
- price values must be realistic and internally consistent (history should end near currentMetrics.price)
- ma20 in history should be a realistic 20-period moving average
- volume in history is relative (millions of units or billions USD)
- technicalSignals must have exactly 5-6 indicators (RSI, MACD, Bollinger Bands, 50MA, 200MA, Volume trend)
- comparison must have 4-5 related assets
- keyEvents must have 3-4 recent events that affected price
- All data must be plausible and internally consistent`,
      },
      {
        role: 'user',
        content: `Query: ${query}\n\n${sparkContent ? `Context:\n${sparkContent.slice(0, 2000)}` : ''}`,
      },
    ],
    max_tokens: 2000,
    response_format: { type: 'json_object' },
  })

  const data = JSON.parse(res.choices[0]?.message?.content ?? '{}')
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } })
}
