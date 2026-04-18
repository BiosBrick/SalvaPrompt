"use client"

import { useLang } from "./LanguageContext"

export function BackLink() {
  const { T } = useLang()
  return (
    <a
      href="/dashboard"
      className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-800 bg-gray-900/40 text-sm text-gray-300 hover:text-white hover:border-gray-700 hover:bg-gray-900 transition-colors"
    >
      <svg
        className="w-4 h-4 text-gray-500 group-hover:text-amber-300 transition-all group-hover:-translate-x-0.5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
      </svg>
      <span>{T.myPrompts}</span>
    </a>
  )
}
