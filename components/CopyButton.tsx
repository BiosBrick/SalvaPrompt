"use client"

import { useState } from "react"

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      onClick={copy}
      className={`inline-flex items-center gap-1.5 text-[11px] px-2 py-1 rounded-md border font-mono transition-colors ${
        copied
          ? "border-emerald-500/30 text-emerald-300 bg-emerald-500/5"
          : "border-gray-800 text-gray-400 hover:text-gray-200 hover:border-gray-700 bg-gray-900/40"
      }`}
    >
      {copied ? (
        <>
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          copied
        </>
      ) : (
        <>
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 5h8a2 2 0 012 2v10M8 5a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2M8 5V3a2 2 0 012-2h4a2 2 0 012 2v2" />
          </svg>
          {label}
        </>
      )}
    </button>
  )
}
