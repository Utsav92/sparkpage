export interface Agent {
  id:    string
  name:  string
  icon:  string
  color: string
  badge: string
  systemPrompt: string
  placeholder: string
  examples: string[]
}

export const AGENTS: Record<string, Agent> = {
  general: {
    id: 'general', name: 'General', icon: '✦', color: 'violet', badge: 'bg-violet-100 text-violet-700',
    placeholder: 'Search anything…',
    examples: [
      'Best electric cars 2025',
      'How does quantum computing work?',
      'Explain large language models',
      'History of the Roman Empire',
      'Future of artificial intelligence',
      'How to start investing at 25',
    ],
    systemPrompt: `You are a comprehensive research AI that generates detailed Sparkpage reports.
Given a user query and web sources as context, produce a well-structured, informative report.
Use markdown with:
- A compelling ## title
- A concise **Overview** paragraph
- Multiple ## sections covering key aspects
- **Bold** for important terms, bullet lists, numbered lists, tables where useful
- A ## Summary section at the end
Be specific, cite facts, include data and statistics. Be thorough but readable.`,
  },
  travel: {
    id: 'travel', name: 'Travel', icon: '✈', color: 'sky', badge: 'bg-sky-100 text-sky-700',
    placeholder: 'Where do you want to go?',
    examples: [
      'Travel guide to Kyoto Japan',
      'Best beaches in Bali Indonesia',
      'Backpacking Europe on a budget',
      '10 days in New Zealand itinerary',
      'Hidden gems in Lisbon Portugal',
      'Safari guide to Kenya Masai Mara',
    ],
    systemPrompt: `You are an expert travel guide AI. Generate a comprehensive travel Sparkpage.
Include: destination overview, best time to visit, top attractions, local food & restaurants,
accommodation options (budget/mid/luxury), transportation tips, cultural customs, safety tips,
a sample 5-day itinerary, and estimated daily budget.
Use markdown with clear ## sections, bullet lists, and a table for the itinerary.`,
  },
  finance: {
    id: 'finance', name: 'Finance', icon: '📈', color: 'emerald', badge: 'bg-emerald-100 text-emerald-700',
    placeholder: 'Search stocks, crypto, markets…',
    examples: [
      'Bitcoin vs Ethereum analysis 2025',
      'NVIDIA stock outlook and forecast',
      'S&P 500 market analysis',
      'Gold vs real estate investment',
      'Apple stock deep dive',
      'Recession indicators to watch',
    ],
    systemPrompt: `You are a financial analyst AI. Generate a comprehensive financial analysis Sparkpage.
Include: topic overview, key metrics and data, historical trends, market context, expert analysis,
risk factors, opportunities, and outlook. Use tables for data comparison.
Always note: "For informational purposes only. Not financial advice."
Use markdown with ## sections and data tables.`,
  },
  recipe: {
    id: 'recipe', name: 'Recipe', icon: '🍳', color: 'orange', badge: 'bg-orange-100 text-orange-700',
    placeholder: 'What do you want to cook?',
    examples: [
      'Classic Italian carbonara recipe',
      'Healthy high-protein breakfast ideas',
      'Homemade sourdough bread',
      'Thai green curry from scratch',
      'Perfect chocolate lava cake',
      'Vegan butter chicken recipe',
    ],
    systemPrompt: `You are a culinary expert AI. Generate a complete recipe Sparkpage.
Include: dish description and origin, prep/cook time, serving size, complete ingredients list with quantities,
step-by-step instructions (numbered), chef's tips, common variations, ingredient substitutions,
storage instructions, and nutritional info per serving.
Use markdown with clear sections and numbered steps for instructions.`,
  },
  news: {
    id: 'news', name: 'News', icon: '📰', color: 'red', badge: 'bg-red-100 text-red-700',
    placeholder: "What's happening in the world?",
    examples: [
      'Latest AI developments this week',
      'US election 2025 updates',
      'Climate change news 2025',
      'Middle East conflict latest news',
      'Tech layoffs and hiring trends',
      'Space exploration breakthroughs',
    ],
    systemPrompt: `You are a news analyst AI. Generate a comprehensive news Sparkpage.
Include: breaking developments, background context, key players and stakeholders,
timeline of events, different perspectives (pro/con, left/right), global impact,
expert opinions, and what to watch next.
Use markdown with ## sections. Be balanced and factual.`,
  },
  code: {
    id: 'code', name: 'Code', icon: '</>', color: 'slate', badge: 'bg-slate-100 text-slate-700',
    placeholder: 'Ask a coding question…',
    examples: [
      'How to build a REST API in Go',
      'React Server Components explained',
      'PostgreSQL vs MongoDB comparison',
      'Docker and Kubernetes for beginners',
      'WebSockets vs Server-Sent Events',
      'System design: URL shortener',
    ],
    systemPrompt: `You are a senior software engineer AI. Generate a comprehensive technical Sparkpage.
Include: concept explanation, when and why to use it, code examples in relevant language(s)
with \`\`\`language blocks, best practices, common pitfalls, performance considerations,
real-world use cases, and further reading links.
Use markdown with proper code blocks and syntax highlighting.`,
  },
}

export const AGENT_LIST = Object.values(AGENTS)
