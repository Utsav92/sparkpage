import { NextRequest } from 'next/server'
import OpenAI from 'openai'
import { AGENTS } from '@/lib/agents'
import { searchSources, sourcesToContext } from '@/lib/search'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
const enc    = new TextEncoder()

function sse(data: unknown) {
  return enc.encode(`data: ${JSON.stringify(data)}\n\n`)
}

export async function POST(req: NextRequest) {
  const { query, agent: agentId = 'general' } = await req.json()
  if (!query?.trim()) return new Response('Missing query', { status: 400 })

  const agent = AGENTS[agentId] ?? AGENTS.general

  const stream = new ReadableStream({
    async start(ctrl) {
      try {
        // 1. Fetch web sources
        const sources = await searchSources(query)
        ctrl.enqueue(sse({ type: 'sources', data: sources }))

        // 2. Stream sparkpage
        const context = sourcesToContext(sources)
        const userMsg = context
          ? `Query: ${query}\n\nWeb sources for context:\n${context}\n\nGenerate a comprehensive Sparkpage report. Use the sources as reference but write in your own words.`
          : `Query: ${query}\n\nGenerate a comprehensive Sparkpage report.`

        const completion = await openai.chat.completions.create({
          model: 'gpt-4o',
          stream: true,
          messages: [
            { role: 'system', content: agent.systemPrompt },
            { role: 'user',   content: userMsg },
          ],
          temperature: 0.7,
          max_tokens: 2500,
        })

        for await (const chunk of completion) {
          const text = chunk.choices[0]?.delta?.content ?? ''
          if (text) ctrl.enqueue(sse({ type: 'content', data: text }))
        }

        ctrl.enqueue(sse({ type: 'done' }))
      } catch (e) {
        ctrl.enqueue(sse({ type: 'error', data: e instanceof Error ? e.message : 'Generation failed' }))
      } finally {
        ctrl.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
