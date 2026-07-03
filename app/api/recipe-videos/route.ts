import { NextRequest } from 'next/server'

export async function POST(req: NextRequest) {
  const { query } = await req.json()

  try {
    const searchQ = encodeURIComponent(`${query} recipe tutorial`)
    const res = await fetch(
      `https://pipedapi.kavin.rocks/search?q=${searchQ}&filter=videos`,
      { headers: { 'User-Agent': 'Mozilla/5.0' }, next: { revalidate: 3600 } }
    )
    if (!res.ok) throw new Error('Piped API error')
    const data = await res.json()

    const videos = (data.items ?? [])
      .filter((v: { type: string; duration?: number }) => v.type === 'stream' && (v.duration ?? 0) > 60)
      .slice(0, 4)
      .map((v: { url: string; title: string; thumbnail: string; uploaderName: string; duration: number; views: number }) => {
        const id = v.url?.replace('/watch?v=', '').split('&')[0] ?? ''
        return {
          id,
          title:     v.title,
          thumbnail: v.thumbnail || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
          channel:   v.uploaderName,
          duration:  v.duration,
          views:     v.views,
          url:       `https://www.youtube.com/watch?v=${id}`,
        }
      })
      .filter((v: { id: string }) => v.id)

    return Response.json({ videos })
  } catch {
    return Response.json({ videos: [] })
  }
}
