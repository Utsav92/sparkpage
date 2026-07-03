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
        content: `Generate 10-12 flashcards as JSON. Return ONLY valid JSON.
Schema:
{
  "title": "...",
  "cards": [
    { "question": "...", "answer": "..." }
  ]
}
Questions must be specific and testable. Answers must be concise (1-2 sentences max).`,
      },
      {
        role: 'user',
        content: `Topic: ${query}\n\n${sparkContent ? `Content:\n${sparkContent.slice(0, 2500)}` : ''}`,
      },
    ],
    max_tokens: 1000,
    response_format: { type: 'json_object' },
  })

  const data = JSON.parse(res.choices[0]?.message?.content ?? '{}')
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } })
}
