"use client"

import { useEffect, useState } from "react"
import { PromptCard } from "./PromptCard"
import { RepoSelector } from "./RepoSelector"
import { PromptFile } from "@/types"
import { DEFAULT_REPO } from "@/lib/utils"
import { useLang } from "./LanguageContext"

type PromptWithSlug = PromptFile & { slug: string }

export function DashboardClient() {
  const { T } = useLang()
  const [repo, setRepo] = useState(DEFAULT_REPO)

  useEffect(() => {
    const saved = localStorage.getItem("pv_repo")
    if (saved) setRepo(saved)
  }, [])
  const [prompts, setPrompts] = useState<PromptWithSlug[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    localStorage.setItem("pv_repo", repo)
    setLoading(true)
    fetch("/api/prompts", { headers: { "x-repo": repo } })
      .then((r) => r.json())
      .then(setPrompts)
      .finally(() => setLoading(false))
  }, [repo])

  const filtered = prompts.filter((p) => {
    const q = search.toLowerCase()
    return (
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q)) ||
      p.model.name.toLowerCase().includes(q) ||
      p.model.provider.toLowerCase().includes(q)
    )
  })

  const uniqueTags = Array.from(new Set(prompts.flatMap((p) => p.tags))).length
  const uniqueModels = Array.from(new Set(prompts.map((p) => p.model.name))).length

  return (
    <div>
      {/* Header */}
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 text-[11px] text-gray-500 font-mono tracking-wider uppercase mb-4">
          <span className="h-px w-6 bg-gray-700" />
          vault · {repo.endsWith("-prti") ? repo.slice(0, -5) : repo}
        </div>

        <div className="flex items-end justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-gray-100 leading-tight">
              {T.myPrompts}
            </h1>
            <div className="mt-3 flex items-center gap-4 text-xs text-gray-500 font-mono">
              <RepoSelector value={repo} onChange={setRepo} />
              {!loading && prompts.length > 0 && (
                <>
                  <span className="text-gray-800">·</span>
                  <span>
                    <span className="text-gray-300">{prompts.length}</span> prompts
                  </span>
                  {uniqueTags > 0 && (
                    <>
                      <span className="text-gray-800">·</span>
                      <span>
                        <span className="text-gray-300">{uniqueTags}</span> tags
                      </span>
                    </>
                  )}
                  {uniqueModels > 0 && (
                    <>
                      <span className="text-gray-800">·</span>
                      <span>
                        <span className="text-gray-300">{uniqueModels}</span> models
                      </span>
                    </>
                  )}
                </>
              )}
            </div>
          </div>

          {!loading && prompts.length > 0 && (
            <div className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="search"
                  placeholder={T.search}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input w-56 pr-8"
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-600 text-xs">⌕</span>
              </div>
              <a href="/prompts/new" className="btn-primary">
                {T.newPrompt}
              </a>
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card animate-pulse h-36 bg-gray-900/40" />
          ))}
        </div>
      ) : prompts.length === 0 ? (
        <div className="border border-dashed border-gray-800 rounded-xl py-20 px-6 text-center">
          <div className="inline-flex items-center gap-2 text-[10px] text-gray-600 font-mono tracking-[0.2em] uppercase mb-4">
            <span className="h-px w-6 bg-gray-800" />
            empty
            <span className="h-px w-6 bg-gray-800" />
          </div>
          <p className="text-xl font-medium text-gray-300 tracking-tight">{T.noPrompts}</p>
          <p className="text-sm mt-2 text-gray-500">{T.noPromptsDesc}</p>
          <a href="/prompts/new" className="btn-primary mt-6 inline-flex">
            {T.newPrompt}
          </a>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-gray-800 rounded-xl">
          <p className="text-gray-500 text-sm">{T.noResults}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <PromptCard key={p.slug} slug={p.slug} prompt={p} repo={repo} />
          ))}
        </div>
      )}
    </div>
  )
}
