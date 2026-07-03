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
        content: `Generate a beautiful, professional presentation (like Gamma or Beautiful.ai) with 8-10 slides as JSON.
Return ONLY valid JSON.

Full schema:
{
  "title": "Presentation Title",
  "theme": {
    "primary": "#hex  (vibrant accent color — finance=#10b981, tech=#6366f1, food=#f97316, travel=#0ea5e9, news=#ef4444, general=#7c3aed)",
    "dark":    "#hex  (dark bg — e.g. #0f172a or #1e1b4b or #0c1a1a)",
    "light":   "#hex  (very light tint — e.g. #f0fdf4 or #eef2ff)"
  },
  "slides": [
    {
      "type": "hero",
      "badge": "2-3 word label",
      "emoji": "🚀",
      "title": "Compelling main headline",
      "subtitle": "One sentence that hooks the audience"
    },
    {
      "type": "bullets",
      "title": "Section Title",
      "icon": "📌",
      "points": [
        { "icon": "✅", "text": "Main point (short)", "detail": "Supporting detail or stat" },
        { "icon": "🔥", "text": "Main point", "detail": "Detail" },
        { "icon": "💡", "text": "Main point", "detail": "Detail" },
        { "icon": "⚡", "text": "Main point", "detail": "Detail" }
      ]
    },
    {
      "type": "cards",
      "title": "Section Title",
      "cards": [
        { "icon": "🎯", "title": "Card Title", "text": "2-sentence description with value" },
        { "icon": "🚀", "title": "Card Title", "text": "Description" },
        { "icon": "💎", "title": "Card Title", "text": "Description" }
      ]
    },
    {
      "type": "stats",
      "title": "Key Numbers",
      "subtitle": "optional context sentence",
      "stats": [
        { "value": "$2.4T",  "label": "Market size",    "icon": "💰", "trend": "up" },
        { "value": "94%",    "label": "Growth rate",    "icon": "📈", "trend": "up" },
        { "value": "3.2x",   "label": "Average ROI",    "icon": "🔁", "trend": "neutral" },
        { "value": "180M+",  "label": "Users globally", "icon": "🌍", "trend": "up" }
      ]
    },
    {
      "type": "two-col",
      "title": "Comparison Title",
      "left":  { "heading": "Left Label", "icon": "🔵", "color": "#hex", "points": ["point 1", "point 2", "point 3"] },
      "right": { "heading": "Right Label","icon": "🟢", "color": "#hex", "points": ["point 1", "point 2", "point 3"] }
    },
    {
      "type": "timeline",
      "title": "How It Works / Process",
      "steps": [
        { "number": "01", "title": "Step title", "text": "Brief description" },
        { "number": "02", "title": "Step title", "text": "Description" },
        { "number": "03", "title": "Step title", "text": "Description" },
        { "number": "04", "title": "Step title", "text": "Description" }
      ]
    },
    {
      "type": "quote",
      "text": "A short, powerful insight or quote (max 20 words)",
      "source": "Expert Name",
      "role": "Title, Company",
      "emoji": "💬"
    },
    {
      "type": "bigtext",
      "label": "short label",
      "headline": "One big bold statement",
      "body": "2-3 sentence explanation of why this matters"
    },
    {
      "type": "summary",
      "title": "Key Takeaways",
      "takeaways": [
        { "icon": "✦", "text": "First main insight", "detail": "Why it matters" },
        { "icon": "✦", "text": "Second main insight", "detail": "Why it matters" },
        { "icon": "✦", "text": "Third main insight", "detail": "Why it matters" }
      ],
      "cta": "One action sentence for the audience"
    }
  ]
}

RULES:
- Slide 1 MUST be "hero", last slide MUST be "summary"
- Include at least one of EACH type: bullets, cards, stats, timeline, quote
- Use rich emojis everywhere — they create visual hierarchy
- Stats values must look real (include units: $, %, x, M, B, T, K)
- All text must be specific and content-rich, not generic placeholders
- theme colors must match the topic mood`,
      },
      {
        role: 'user',
        content: `Topic: ${query}\n\n${sparkContent ? `Content to draw from:\n${sparkContent.slice(0, 3000)}` : ''}`,
      },
    ],
    max_tokens: 2200,
    response_format: { type: 'json_object' },
  })

  const data = JSON.parse(res.choices[0]?.message?.content ?? '{}')
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } })
}
