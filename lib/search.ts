export interface Source {
  title:   string
  url:     string
  content: string
  score?:  number
  favicon: string
  domain:  string
}

export async function searchSources(query: string, maxResults = 8): Promise<Source[]> {
  const key = process.env.TAVILY_API_KEY
  if (!key) return []

  try {
    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: key,
        query,
        search_depth: 'advanced',
        max_results: maxResults,
        include_answer: false,
        include_images: false,
        include_raw_content: false,
      }),
    })
    if (!res.ok) return []
    const data = await res.json()
    return (data.results ?? []).map((r: { title: string; url: string; content: string; score?: number }) => ({
      title:   r.title,
      url:     r.url,
      content: r.content?.slice(0, 400) ?? '',
      score:   r.score,
      domain:  new URL(r.url).hostname.replace('www.', ''),
      favicon: `https://www.google.com/s2/favicons?domain=${new URL(r.url).hostname}&sz=32`,
    }))
  } catch {
    return []
  }
}

export function sourcesToContext(sources: Source[]): string {
  return sources
    .map((s, i) => `[${i + 1}] ${s.title}\nURL: ${s.url}\n${s.content}`)
    .join('\n\n---\n\n')
}
