import { NextRequest } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

function splitAtSentences(text: string, maxLen = 4000): string[] {
  if (text.length <= maxLen) return [text]
  const chunks: string[] = []
  let remaining = text.trim()
  while (remaining.length > maxLen) {
    let cut = -1
    for (const sep of ['. ', '! ', '? ', '\n\n', '\n']) {
      const idx = remaining.lastIndexOf(sep, maxLen)
      if (idx > cut) cut = idx + sep.length
    }
    if (cut <= 0) cut = maxLen
    chunks.push(remaining.slice(0, cut).trim())
    remaining = remaining.slice(cut).trim()
  }
  if (remaining) chunks.push(remaining)
  return chunks
}

async function synthesize(text: string): Promise<ArrayBuffer> {
  // Try HD first, fall back to standard
  for (const model of ['tts-1-hd', 'tts-1'] as const) {
    try {
      const res = await openai.audio.speech.create({
        model,
        voice: 'nova',
        input: text,
        response_format: 'mp3',
      })
      return res.arrayBuffer()
    } catch (e: unknown) {
      const code = (e as { code?: string })?.code
      if (model === 'tts-1-hd' && (code === 'insufficient_quota' || code === 'model_not_found')) {
        continue // try fallback
      }
      throw e
    }
  }
  throw new Error('TTS failed on all models')
}

export async function POST(req: NextRequest) {
  try {
    const { query, sparkContent } = await req.json()

    if (!process.env.OPENAI_API_KEY) {
      return Response.json({ error: 'OPENAI_API_KEY is not set' }, { status: 500 })
    }

    // 1. Generate script
    const scriptRes = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are an engaging podcast host. Write a single-host podcast episode script of 700-800 words (~5 minutes of speech).

Structure:
1. Hook opening (30s) — surprising fact or bold statement
2. Introduction (30s) — what the episode covers and why it matters
3. Deep dive section 1 (90s) — first major aspect with details and examples
4. Deep dive section 2 (90s) — second major aspect with stories or data
5. Deep dive section 3 (60s) — third aspect or counterpoint
6. Key insights (30s) — 3 concise takeaways
7. Sign-off (30s) — memorable closing thought + "Thanks for listening"

Write ONLY the spoken words. No labels, no stage directions, no headers.
Be conversational, warm, and authoritative. Use rhetorical questions. Ellipses for natural pauses.`,
        },
        {
          role: 'user',
          content: `Topic: ${query}\n\n${sparkContent ? `Reference:\n${sparkContent.slice(0, 2500)}` : ''}`,
        },
      ],
      max_tokens: 1200,
    })

    const script = scriptRes.choices[0]?.message?.content ?? ''
    if (!script) return Response.json({ error: 'Script generation returned empty result' }, { status: 500 })

    // 2. Synthesize audio (chunked, with model fallback)
    const chunks = splitAtSentences(script, 4000)
    const audioBuffers = await Promise.all(chunks.map(chunk => synthesize(chunk)))
    const combined = Buffer.concat(audioBuffers.map(b => Buffer.from(b)))

    return Response.json({ script, audioBase64: combined.toString('base64') })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'Unknown error'
    const code = (e as { code?: string })?.code ?? ''
    console.error('[podcast]', msg)

    if (code === 'insufficient_quota') {
      return Response.json({ error: 'OpenAI quota exceeded. Please add credits to your account.' }, { status: 402 })
    }
    if (code === 'invalid_api_key') {
      return Response.json({ error: 'Invalid OpenAI API key.' }, { status: 401 })
    }
    return Response.json({ error: msg || 'Podcast generation failed' }, { status: 500 })
  }
}
