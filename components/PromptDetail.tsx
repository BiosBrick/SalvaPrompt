"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { PromptFile } from "@/types"
import { CopyButton } from "./CopyButton"
import { useLang } from "./LanguageContext"

const PROVIDER_COLORS: Record<string, string> = {
  openai: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  anthropic: "bg-orange-500/10 text-orange-300 border-orange-500/20",
  google: "bg-sky-500/10 text-sky-300 border-sky-500/20",
  altro: "bg-gray-800/60 text-gray-400 border-gray-700/60",
}

const DATE_LOCALES: Record<string, string> = {
  it: "it-IT", en: "en-GB", fr: "fr-FR", de: "de-DE", es: "es-ES",
  pt: "pt-PT", nl: "nl-NL", pl: "pl-PL", ro: "ro-RO", sv: "sv-SE",
  el: "el-GR", cs: "cs-CZ", hu: "hu-HU",
}

export function PromptDetail({ slug, repo, prompt }: { slug: string; repo: string; prompt: PromptFile }) {
  const router = useRouter()
  const { T, lang } = useLang()
  const [deleting, setDeleting] = useState(false)
  const providerColor = PROVIDER_COLORS[prompt.model.provider] ?? PROVIDER_COLORS.altro

  const handleDelete = async () => {
    if (!confirm(`${T.confirmDelete} "${prompt.title}"?`)) return
    setDeleting(true)
    await fetch(`/api/prompts/${slug}`, { method: "DELETE", headers: { "x-repo": repo } })
    router.push("/dashboard")
  }

  const fullText = [
    prompt.prompts.system ? `[SYSTEM]\n${prompt.prompts.system}` : "",
    `[USER]\n${prompt.prompts.user}`,
  ].filter(Boolean).join("\n\n")

  const formattedDate = new Date(prompt.created_at).toLocaleDateString(
    DATE_LOCALES[lang] ?? "it-IT",
    { day: "numeric", month: "long", year: "numeric" },
  )

  return (
    <div className="mt-6 space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 text-[11px] text-gray-500 font-mono tracking-wider uppercase mb-3">
          <span className="h-px w-6 bg-gray-700" />
          <span className="text-amber-300/80">{slug}</span>
          <span className="text-gray-700">.prt</span>
        </div>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="min-w-0">
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-gray-100 leading-tight break-words">
              {prompt.title}
            </h1>
            {prompt.description && (
              <p className="text-gray-400 mt-2 text-[15px] leading-relaxed max-w-2xl">{prompt.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <CopyButton text={fullText} label={T.copyAll} />
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-1.5 text-[11px] px-2 py-1 rounded-md border border-red-500/20 bg-red-500/5 text-red-300/90 hover:text-red-200 hover:border-red-500/40 hover:bg-red-500/10 transition-colors disabled:opacity-50 font-mono"
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M1 7h22M8 7V4a1 1 0 011-1h6a1 1 0 011 1v3" />
              </svg>
              {deleting ? T.deleting : T.delete}
            </button>
          </div>
        </div>

        {/* Meta row */}
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11.5px] font-mono">
          <span className={`badge border ${providerColor}`}>{prompt.model.provider}</span>
          <span className="text-gray-300">{prompt.model.name}</span>
          {prompt.model.app && (
            <>
              <span className="text-gray-800">·</span>
              <span className="text-gray-500">{prompt.model.app}</span>
            </>
          )}
          <span className="text-gray-800">·</span>
          <span className="text-gray-500">
            {formattedDate} {T.by}{" "}
            <a
              href={`https://github.com/${prompt.author}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-300/90 hover:text-amber-200 transition-colors"
            >
              @{prompt.author}
            </a>
          </span>
        </div>
      </div>

      {/* Parameters */}
      <section>
        <div className="flex items-center gap-3 mb-4">
          <span className="text-[10px] text-gray-600 font-mono tracking-[0.2em]">01</span>
          <h2 className="text-xs uppercase tracking-[0.18em] text-gray-300 font-mono">{T.parameters}</h2>
          <span className="flex-1 h-px bg-gray-800" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            [T.temperature.split(" (")[0], prompt.parameters.temperature],
            ["top-p", prompt.parameters.top_p],
            [T.maxTokens, prompt.parameters.max_tokens],
            [T.seed, prompt.parameters.seed ?? "—"],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-lg border border-gray-800 bg-gray-900/30 p-3">
              <p className="text-gray-500 text-[10px] uppercase tracking-wider font-mono">{label}</p>
              <p className="text-gray-100 font-mono text-lg mt-1">{String(value)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* System prompt */}
      {prompt.prompts.system && (
        <section>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-[10px] text-gray-600 font-mono tracking-[0.2em]">02</span>
            <h2 className="text-xs uppercase tracking-[0.18em] text-gray-300 font-mono">{T.systemPrompt}</h2>
            <span className="flex-1 h-px bg-gray-800" />
            <CopyButton text={prompt.prompts.system} label={T.copy} />
          </div>
          <pre className="rounded-lg border border-gray-800 bg-gray-950/60 p-4 text-[13px] font-mono whitespace-pre-wrap break-words text-gray-200 leading-relaxed">
            {prompt.prompts.system}
          </pre>
        </section>
      )}

      {/* User prompt */}
      <section>
        <div className="flex items-center gap-3 mb-3">
          <span className="text-[10px] text-gray-600 font-mono tracking-[0.2em]">{prompt.prompts.system ? "03" : "02"}</span>
          <h2 className="text-xs uppercase tracking-[0.18em] text-gray-300 font-mono">{T.userPrompt}</h2>
          <span className="flex-1 h-px bg-gray-800" />
          <CopyButton text={prompt.prompts.user} label={T.copy} />
        </div>
        <pre className="rounded-lg border border-gray-800 bg-gray-950/60 p-4 text-[13px] font-mono whitespace-pre-wrap break-words text-gray-200 leading-relaxed">
          {prompt.prompts.user}
        </pre>
      </section>

      {/* Tags */}
      {prompt.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {prompt.tags.map((t) => (
            <span
              key={t}
              className="inline-flex items-center text-[11.5px] text-gray-300 border border-gray-800 bg-gray-900/40 rounded px-2 py-0.5 font-mono"
            >
              <span className="text-gray-600 mr-0.5">#</span>{t}
            </span>
          ))}
        </div>
      )}

      {/* Raw JSON */}
      <details className="group rounded-xl border border-gray-800 bg-gray-900/20">
        <summary className="cursor-pointer list-none px-4 py-3 flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-gray-500 hover:text-gray-300 font-mono transition-colors">
          <span className="group-open:rotate-90 transition-transform inline-block text-gray-600">›</span>
          {T.rawFile}
          <span className="ml-auto">
            <CopyButton text={JSON.stringify(prompt, null, 2)} label={T.copyJson} />
          </span>
        </summary>
        <pre className="px-4 pb-4 text-[12px] font-mono text-gray-300 overflow-auto max-h-96 leading-relaxed">
          {JSON.stringify(prompt, null, 2)}
        </pre>
      </details>
    </div>
  )
}
