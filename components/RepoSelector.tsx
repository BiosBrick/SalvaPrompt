"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { DEFAULT_REPO } from "@/lib/utils"
import { useLang } from "./LanguageContext"

function displayName(repo: string) {
  return repo.endsWith("-prti") ? repo.slice(0, -5) : repo
}

interface Props {
  value: string
  onChange: (repo: string) => void
}

export function RepoSelector({ value, onChange }: Props) {
  const { T } = useLang()
  const router = useRouter()
  const [repos, setRepos] = useState<string[]>([])
  const [visibility, setVisibility] = useState<"public" | "private" | null>(null)
  const [open, setOpen] = useState(false)
  const [savingVisibility, setSavingVisibility] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch(`/api/repo?repo=${value}`)
      .then((r) => r.json())
      .then((d) => {
        setVisibility(d.visibility)
        setRepos(d.repos ?? [])
      })
  }, [value])

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  const toggleVisibility = async () => {
    if (!visibility) return
    setSavingVisibility(true)
    const isPrivate = visibility !== "private"
    await fetch("/api/repo", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPrivate, repo: value }),
    })
    setVisibility(isPrivate ? "private" : "public")
    setSavingVisibility(false)
  }

  const deleteRepo = async (repo: string) => {
    if (!confirm(`Eliminare il vault "${displayName(repo)}"? Verrà rimosso definitivamente.`)) return
    setDeleting(repo)
    const res = await fetch(`/api/repo?repo=${encodeURIComponent(repo)}`, { method: "DELETE" })
    setDeleting(null)
    if (!res.ok) {
      const d = await res.json().catch(() => ({}))
      alert(d.error || "Errore nell'eliminazione")
      return
    }
    const remaining = repos.filter((r) => r !== repo)
    setRepos(remaining)
    if (repo === value) {
      if (remaining.length > 0) onChange(remaining[0])
      else router.push("/onboarding")
    }
    router.refresh()
  }

  const selectRepo = (repo: string) => {
    onChange(repo)
    setOpen(false)
    fetch(`/api/repo?repo=${repo}`)
      .then((r) => r.json())
      .then((d) => setVisibility(d.visibility))
  }

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Repo picker */}
      <div className="relative" ref={ref}>
        <button
          onClick={() => setOpen(!open)}
          className="flex items-center gap-1.5 text-xs text-amber-300/90 hover:text-amber-200 transition-colors font-mono"
        >
          <span>{displayName(value)}</span>
          <span className="text-gray-600">▾</span>
        </button>

        {open && (
          <div className="absolute top-7 left-0 z-20 w-64 bg-gray-900 border border-gray-800 rounded-xl shadow-2xl shadow-black/60 overflow-hidden">
            <div className="px-3 py-2 text-[10px] text-gray-500 uppercase tracking-[0.18em] border-b border-gray-800 font-mono">
              vaults
            </div>
            <ul className="max-h-52 overflow-y-auto">
              {repos.map((r) => (
                <li key={r} className="group flex items-center hover:bg-gray-800 transition-colors">
                  <button
                    onClick={() => selectRepo(r)}
                    className={`flex-1 text-left px-3 py-2 text-sm font-mono ${
                      r === value ? "text-amber-300 font-medium" : "text-gray-300"
                    }`}
                  >
                    {r === value ? <span className="mr-1 text-amber-300">›</span> : <span className="mr-1 text-gray-700">·</span>}
                    {displayName(r)}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      deleteRepo(r)
                    }}
                    disabled={deleting === r}
                    className="px-2 py-2 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                    title="Elimina vault"
                  >
                    {deleting === r ? "…" : "✕"}
                  </button>
                </li>
              ))}
            </ul>

            <div className="border-t border-gray-800">
              <a
                href="/onboarding/new"
                className="block w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
              >
                {T.newVaultLink}
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Visibility toggle */}
      {visibility && (
        <button
          onClick={toggleVisibility}
          disabled={savingVisibility}
          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-mono tracking-wider uppercase transition-colors ${
            visibility === "private"
              ? "border-amber-500/30 text-amber-300/90 hover:border-amber-500/50 bg-amber-500/5"
              : "border-gray-800 text-gray-500 hover:text-gray-300 hover:border-gray-700"
          }`}
          title={visibility === "private" ? T.repoPrivate : T.repoPublic}
        >
          {visibility === "private" ? "private" : "public"}
          {savingVisibility && <span className="ml-1 opacity-60">…</span>}
        </button>
      )}
    </div>
  )
}
