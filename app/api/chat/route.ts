import { NextRequest } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(req: NextRequest) {
  const { messages, sparkContent, agentId = 'general' } = await req.json()
  if (!messages?.length) return new Response('Missing messages', { status: 400 })

  const system = sparkContent
    ? `You are a helpful AI assistant. The user is viewing the following Sparkpage report:\n\n${sparkContent.slice(0, 3000)}\n\nAnswer follow-up questions about this content concisely and helpfully.`
    : `You are a helpful AI assistant. Answer the user's question concisely and helpfully.`

  const stream = new ReadableStream({
    async start(ctrl) {
      const enc = new TextEncoder()
      try {
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o',
          stream: true,
          messages: [{ role: 'system', content: system }, ...messages],
          temperature: 0.7,
          max_tokens: 800,
        })
        for await (const chunk of completion) {
          const text = chunk.choices[0]?.delta?.content ?? ''
          if (text) ctrl.enqueue(enc.encode(text))
        }
      } catch (e) {
        ctrl.enqueue(enc.encode(`Error: ${e instanceof Error ? e.message : 'Chat failed'}`))
      } finally {
        ctrl.close()
      }
    },
  })

  return new Response(stream, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' },
  })
}
