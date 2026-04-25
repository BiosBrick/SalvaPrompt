"use client"

import { useEffect, useState, useRef } from "react"
import { useSession } from "next-auth/react"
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
  const { data: session } = useSession()
  const router = useRouter()
  const [repos, setRepos] = useState<string[]>([])
  const [visibility, setVisibility] = useState<"public" | "private" | null>(null)
  const [open, setOpen] = useState(false)
  const [savingVisibility, setSavingVisibility] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch(`/api/repo?repo=${value}`)
      .then((r) => r.json())
      .then((d) => {
        setVisibility(d.visibility)
        setRepos(d.repos ?? [])
      })
  }, [value])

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

  const selectRepo = (repo: string) => {
    onChange(repo)
    setOpen(false)
    fetch(`/api/repo?repo=${repo}`)
      .then((r) => r.json())
      .then((d) => setVisibility(d.visibility))
  }

  const provider = session?.provider ?? "github"
  const username = session?.username ?? ""

  const repoUrl =
    provider === "bitbucket"
      ? `https://bitbucket.org/${username}/${deleteTarget}/admin`
      : `https://github.com/${username}/${deleteTarget}/settings`

  return (
    <>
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
                        setOpen(false)
                        setDeleteTarget(r)
                      }}
                      className="px-2 py-2 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                      title="Elimina vault"
                    >
                      ✕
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

      {/* Delete info modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl bg-gray-950 border border-gray-800 shadow-2xl shadow-black/80 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Icon + title */}
            <div className="flex items-start gap-3 mb-4">
              <div className="shrink-0 mt-0.5 flex items-center justify-center w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/20">
                <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
                </svg>
              </div>
              <div>
                <h2 className="text-base font-semibold text-gray-100 leading-snug">
                  {T.deleteVaultTitle}
                </h2>
                <p className="mt-0.5 text-[11px] font-mono text-gray-500">
                  {displayName(deleteTarget)}
                </p>
              </div>
            </div>

            {/* Message */}
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              {T.deleteVaultMsg}
            </p>

            {/* Repo label */}
            <div className="mb-5 flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-900 border border-gray-800 text-[11px] font-mono text-gray-400">
              <svg className="w-3.5 h-3.5 text-gray-600 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              <span className="text-gray-500">{username} /</span>
              <span className="text-gray-300">{deleteTarget}</span>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <a
                href={repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 hover:border-red-500/50 transition-colors text-sm font-medium"
              >
                {provider === "bitbucket" ? T.deleteVaultGoBitbucket : T.deleteVaultGoGitHub}
              </a>
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2.5 rounded-lg border border-gray-800 text-gray-400 hover:text-gray-200 hover:border-gray-700 transition-colors text-sm"
              >
                {T.deleteVaultClose}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
