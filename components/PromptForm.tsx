"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { PROVIDERS, PROVIDER_MODELS, PROVIDER_APPS, DEFAULT_REPO } from "@/lib/utils"
import { useLang } from "./LanguageContext"

export function PromptForm() {
  const router = useRouter()
  const { T } = useLang()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [provider, setProvider] = useState("openai")
  const [tagInput, setTagInput] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const [repoPrivate, setRepoPrivate] = useState(false)

  const models = PROVIDER_MODELS[provider] ?? []
  const apps = PROVIDER_APPS[provider] ?? []

  const addTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      const t = tagInput.trim().replace(/^#/, "")
      if (t && !tags.includes(t)) setTags([...tags, t])
      setTagInput("")
    }
  }

  const removeTag = (t: string) => setTags(tags.filter((x) => x !== t))

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    const fd = new FormData(e.currentTarget)
    const body = {
      title: fd.get("title"),
      description: fd.get("description"),
      provider,
      modelName: fd.get("modelName"),
      app: fd.get("app"),
      temperature: fd.get("temperature"),
      top_p: fd.get("top_p"),
      max_tokens: fd.get("max_tokens"),
      seed: fd.get("seed"),
      systemPrompt: fd.get("systemPrompt"),
      userPrompt: fd.get("userPrompt"),
      tags,
      repoPrivate,
      repo: typeof window !== "undefined" ? (localStorage.getItem("pv_repo") || DEFAULT_REPO) : DEFAULT_REPO,
    }

    try {
      const res = await fetch("/api/prompts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error(await res.text())
      const { slug, repo } = await res.json()
      router.push(`/prompts/${slug}?repo=${repo}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : T.errorUnknown)
      setLoading(false)
    }
  }

  const sectionHeader = (label: string, num: string) => (
    <div className="flex items-center gap-3 mb-5">
      <span className="text-[10px] text-gray-600 font-mono tracking-[0.2em]">{num}</span>
      <h2 className="text-xs uppercase tracking-[0.18em] text-gray-300 font-mono">{label}</h2>
      <span className="flex-1 h-px bg-gray-800" />
    </div>
  )

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-lg p-3 text-sm">
          {error}
        </div>
      )}

      {/* Basic info */}
      <section className="rounded-xl border border-gray-800 bg-gray-900/30 p-5 sm:p-6">
        {sectionHeader(T.information, "01")}
        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="title">{T.titleRequired}</label>
            <input id="title" name="title" className="input" required placeholder={T.titlePlaceholder} />
          </div>
          <div>
            <label className="label" htmlFor="description">{T.description}</label>
            <input id="description" name="description" className="input" placeholder={T.descPlaceholder} />
          </div>
        </div>
      </section>

      {/* Model */}
      <section className="rounded-xl border border-gray-800 bg-gray-900/30 p-5 sm:p-6">
        {sectionHeader(T.model, "02")}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="label">{T.provider}</label>
            <select
              name="provider"
              className="input"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
            >
              {PROVIDERS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="modelName">{T.model}</label>
            {models.length > 0 ? (
              <select id="modelName" name="modelName" className="input">
                {models.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            ) : (
              <input id="modelName" name="modelName" className="input" placeholder={T.modelPlaceholder} required />
            )}
          </div>
          <div>
            <label className="label" htmlFor="app">{T.application}</label>
            {apps.length > 0 ? (
              <select id="app" name="app" className="input">
                {apps.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            ) : (
              <input id="app" name="app" className="input" placeholder={T.appPlaceholder} required />
            )}
          </div>
        </div>
      </section>

      {/* Parameters */}
      <section className="rounded-xl border border-gray-800 bg-gray-900/30 p-5 sm:p-6">
        {sectionHeader(T.parameters, "03")}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="temperature">{T.temperature}</label>
            <input id="temperature" name="temperature" type="number" step="0.01" min="0" max="2" defaultValue="0.7" className="input font-mono" required />
          </div>
          <div>
            <label className="label" htmlFor="top_p">{T.topP}</label>
            <input id="top_p" name="top_p" type="number" step="0.01" min="0" max="1" defaultValue="1" className="input font-mono" required />
          </div>
          <div>
            <label className="label" htmlFor="max_tokens">{T.maxTokens}</label>
            <input id="max_tokens" name="max_tokens" type="number" min="1" defaultValue="1000" className="input font-mono" required />
          </div>
          <div>
            <label className="label" htmlFor="seed">{T.seed} <span className="text-gray-600">({T.optional})</span></label>
            <input id="seed" name="seed" type="number" className="input font-mono" placeholder="42" />
          </div>
        </div>
      </section>

      {/* Prompts */}
      <section className="rounded-xl border border-gray-800 bg-gray-900/30 p-5 sm:p-6">
        {sectionHeader(T.prompts, "04")}
        <div className="space-y-4">
          <div>
            <label className="label" htmlFor="systemPrompt">{T.systemPrompt}</label>
            <textarea id="systemPrompt" name="systemPrompt" rows={4} className="input resize-y font-mono text-[13px]" placeholder={T.systemPlaceholder} />
          </div>
          <div>
            <label className="label" htmlFor="userPrompt">{T.userPromptRequired}</label>
            <textarea id="userPrompt" name="userPrompt" rows={6} required className="input resize-y font-mono text-[13px]" placeholder={T.userPlaceholder} />
          </div>
        </div>
      </section>

      {/* Tags */}
      <section className="rounded-xl border border-gray-800 bg-gray-900/30 p-5 sm:p-6">
        {sectionHeader(T.tags, "05")}
        <div className="space-y-3">
          <input
            type="text"
            className="input"
            placeholder={T.addTag}
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={addTag}
          />
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {tags.map((t) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 text-[11.5px] text-gray-300 border border-gray-800 bg-gray-900/60 rounded px-2 py-0.5 font-mono"
                >
                  <span className="text-gray-600">#</span>{t}
                  <button
                    type="button"
                    onClick={() => removeTag(t)}
                    className="text-gray-600 hover:text-red-400 ml-0.5 transition-colors"
                    aria-label={`remove ${t}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3">
        {loading ? T.saving : T.savePrompt}
      </button>
    </form>
  )
}
