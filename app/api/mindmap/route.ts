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
        content: `Generate a mind map as JSON. Return ONLY valid JSON.
Schema:
{
  "root": "Central Topic (short, 3-5 words)",
  "branches": [
    { "label": "Branch Name", "color": "#hex", "children": ["item 1", "item 2", "item 3"] }
  ]
}
Include 5-7 branches, each with 2-4 children.
Use these colors cyclically: #7c3aed, #0ea5e9, #10b981, #f59e0b, #ef4444, #8b5cf6, #06b6d4`,
      },
      {
        role: 'user',
        content: `Topic: ${query}\n\n${sparkContent ? `Content:\n${sparkContent.slice(0, 2000)}` : ''}`,
      },
    ],
    max_tokens: 900,
    response_format: { type: 'json_object' },
  })

  const data = JSON.parse(res.choices[0]?.message?.content ?? '{}')
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } })
}
