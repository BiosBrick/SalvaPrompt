"use client"

import { useEffect, useState } from "react"

export function RepoVisibility() {
  const [visibility, setVisibility] = useState<"public" | "private" | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch("/api/repo")
      .then((r) => r.json())
      .then((d) => setVisibility(d.visibility))
      .finally(() => setLoading(false))
  }, [])

  const toggle = async () => {
    if (!visibility) return
    setSaving(true)
    const newVal = visibility === "private" ? false : true
    await fetch("/api/repo", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPrivate: newVal }),
    })
    setVisibility(newVal ? "private" : "public")
    setSaving(false)
  }

  if (loading || !visibility) return null

  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="text-gray-500">Repo:</span>
      <button
        onClick={toggle}
        disabled={saving}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium transition-colors ${
          visibility === "private"
            ? "bg-yellow-900/40 border-yellow-700 text-yellow-300 hover:bg-yellow-800/50"
            : "bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700"
        }`}
      >
        {visibility === "private" ? "🔒 Privato" : "🌐 Pubblico"}
        <span className="text-gray-500">{saving ? "…" : "· cambia"}</span>
      </button>
    </div>
  )
}
