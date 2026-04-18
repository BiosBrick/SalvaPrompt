import Link from "next/link"
import { PromptFile } from "@/types"

const PROVIDER_COLORS: Record<string, string> = {
  openai: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  anthropic: "bg-orange-500/10 text-orange-300 border-orange-500/20",
  google: "bg-sky-500/10 text-sky-300 border-sky-500/20",
  altro: "bg-gray-800/60 text-gray-400 border-gray-700/60",
}

export function PromptCard({ slug, prompt, repo }: { slug: string; prompt: PromptFile; repo?: string }) {
  const providerColor = PROVIDER_COLORS[prompt.model.provider] ?? PROVIDER_COLORS.altro
  const date = new Date(prompt.created_at).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

  return (
    <Link
      href={`/prompts/${slug}${repo ? `?repo=${repo}` : ""}`}
      className="group relative block rounded-xl border border-gray-800/80 bg-gray-900/30 p-5 hover:border-gray-700 hover:bg-gray-900/60 transition-colors"
    >
      {/* Subtle corner mark */}
      <span className="absolute top-0 right-0 pr-3 pt-2 text-[9px] text-gray-700 font-mono tracking-wider group-hover:text-gray-600 transition-colors">
        .prt
      </span>

      <div className="flex items-start justify-between gap-3 pr-4">
        <h2 className="font-semibold text-gray-100 group-hover:text-white transition-colors line-clamp-1 tracking-tight">
          {prompt.title}
        </h2>
        <span className={`badge border shrink-0 ${providerColor}`}>{prompt.model.provider}</span>
      </div>

      {prompt.description && (
        <p className="text-gray-400 text-sm mt-1.5 line-clamp-2 leading-relaxed">{prompt.description}</p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-gray-500 font-mono">
        <span className="text-gray-300">{prompt.model.name}</span>
        <span className="text-gray-800">·</span>
        <span>T <span className="text-gray-400">{prompt.parameters.temperature}</span></span>
        {prompt.model.app && (
          <>
            <span className="text-gray-800">·</span>
            <span>{prompt.model.app}</span>
          </>
        )}
      </div>

      {prompt.tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {prompt.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center text-[10.5px] text-gray-500 border border-gray-800 rounded px-1.5 py-0.5 font-mono"
            >
              <span className="text-gray-700 mr-0.5">#</span>{tag}
            </span>
          ))}
          {prompt.tags.length > 4 && (
            <span className="text-[10.5px] text-gray-600 font-mono self-center">
              +{prompt.tags.length - 4}
            </span>
          )}
        </div>
      )}

      <div className="mt-4 pt-3 border-t border-gray-800/70 flex items-center justify-between text-[10.5px] text-gray-600 font-mono">
        <span>{date}</span>
        <span className="opacity-0 group-hover:opacity-100 transition-opacity text-amber-400/80">
          open →
        </span>
      </div>
    </Link>
  )
}
