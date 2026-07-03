import type { Source } from '@/lib/search'

export default function SourceCard({ source, index }: { source: Source; index: number }) {
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex gap-3 p-3 rounded-xl border border-gray-100 hover:border-violet-200 hover:bg-violet-50/40 transition-all group"
    >
      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-violet-100 text-violet-600 text-xs font-bold flex items-center justify-center">
        {index + 1}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-violet-700 leading-snug">
          {source.title}
        </p>
        <div className="flex items-center gap-1.5 mt-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={source.favicon} alt="" className="w-3.5 h-3.5 rounded-sm" onError={e => (e.currentTarget.style.display='none')} />
          <span className="text-xs text-gray-400 truncate">{source.domain}</span>
        </div>
        {source.content && (
          <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">{source.content}</p>
        )}
      </div>
    </a>
  )
}
