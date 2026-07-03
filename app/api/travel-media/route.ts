import { NextRequest } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(req: NextRequest) {
  const { query } = await req.json()

  // Extract structured destination info via GPT
  const res = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `Extract travel destination info as JSON. Return ONLY valid JSON.
Schema:
{
  "destination": "Full destination name (e.g. Kyoto, Japan)",
  "mapQuery": "Best Google Maps search query for this destination (e.g. 'Kyoto Japan')",
  "country": "Country name",
  "region": "Region/state/province",
  "timezone": "e.g. JST (UTC+9)",
  "language": "Primary language(s)",
  "currency": "Currency name and symbol e.g. Japanese Yen (¥)",
  "bestTime": "Best months to visit e.g. March–May, October–November",
  "climate": "Brief climate description",
  "population": "City/area population (formatted)",
  "knownFor": ["string", "string", "string", "string"],
  "mustVisit": [
    { "name": "string", "type": "string (e.g. Temple, Museum, Beach)", "description": "1 sentence" }
  ],
  "imagePrompts": [
    "Pollinations prompt 1 (vivid, photographic, specific landmark)",
    "Pollinations prompt 2",
    "Pollinations prompt 3",
    "Pollinations prompt 4",
    "Pollinations prompt 5",
    "Pollinations prompt 6"
  ]
}
mustVisit must have 6 items. imagePrompts must have 6 items — cover: famous landmark, street scene, local food, nature, hotel/resort, night/sunset.
Each imagePrompt should be detailed: "[location] [subject], professional travel photography, golden hour, 4k"`,
      },
      { role: 'user', content: `Travel query: ${query}` },
    ],
    max_tokens: 900,
    response_format: { type: 'json_object' },
  })

  const data = JSON.parse(res.choices[0]?.message?.content ?? '{}')

  // Get coordinates from Nominatim (OpenStreetMap)
  try {
    const nominatim = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(data.mapQuery ?? data.destination)}&format=json&limit=1`,
      { headers: { 'User-Agent': 'Genspark-Clone/1.0' } }
    )
    const places = await nominatim.json()
    if (places[0]) {
      data.lat = parseFloat(places[0].lat)
      data.lon = parseFloat(places[0].lon)
    }
  } catch { /* coordinates optional */ }

  return Response.json(data)
}
