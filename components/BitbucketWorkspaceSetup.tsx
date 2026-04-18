"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export function BitbucketWorkspaceSetup({ defaultSlug }: { defaultSlug: string }) {
  const router = useRouter()
  const [slug, setSlug] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const value = slug.trim()
    if (!value) return
    setSubmitting(true)
    setError(null)
    const res = await fetch("/api/bitbucket/workspace", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: value }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || "Errore")
      setSubmitting(false)
      return
    }
    router.push("/dashboard")
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 text-[11px] text-gray-500 font-mono tracking-wider uppercase mb-3">
          <span className="h-px w-6 bg-gray-700" />
          bitbucket · workspace
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-gray-100">
          Seleziona il tuo workspace
        </h1>
        <p className="mt-3 text-sm text-gray-400">
          I repo Bitbucket vivono dentro un workspace. Scegli dove salvare i prompt.
        </p>

        <div className="mt-4 rounded-lg border border-gray-800 bg-gray-900/40 px-4 py-3 space-y-2 text-xs text-gray-400">
          <p className="font-medium text-gray-300">Come trovare il tuo workspace slug:</p>
          <ol className="list-decimal list-inside space-y-1">
            <li>Vai su <span className="font-mono text-gray-300">bitbucket.org</span> e accedi</li>
            <li>Clicca sull'icona del tuo profilo in alto a destra</li>
            <li>Seleziona il workspace che vuoi usare</li>
            <li>Guarda l'URL: <span className="font-mono text-gray-300">bitbucket.org/<span className="text-amber-300">[slug]</span>/</span></li>
          </ol>
          <p className="text-gray-500">Es. se l'URL è <span className="font-mono">bitbucket.org/repos88/</span>, lo slug è <span className="font-mono text-amber-300">repos88</span>.</p>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-3">
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="my-workspace"
          autoFocus
          className="w-full px-3 py-2.5 rounded-lg bg-gray-900/60 border border-gray-800 focus:border-amber-400/40 focus:ring-2 focus:ring-amber-400/20 outline-none text-sm text-gray-100 font-mono"
        />
        <button
          type="submit"
          disabled={submitting || !slug.trim()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gray-100 text-gray-950 font-medium hover:bg-white transition-colors text-sm disabled:opacity-50"
        >
          {submitting ? "Verifico…" : "Continua →"}
        </button>
      </form>

      {error && (
        <div className="text-sm text-red-400 border border-red-900/40 bg-red-950/20 rounded-lg px-3 py-2">
          {error}
        </div>
      )}
    </div>
  )
}
