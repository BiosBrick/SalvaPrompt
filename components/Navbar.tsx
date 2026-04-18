"use client"

import { useSession, signOut } from "next-auth/react"
import Link from "next/link"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { useLang } from "./LanguageContext"
import { LANGUAGES, LangCode } from "@/lib/i18n"

export function Navbar() {
  const { data: session } = useSession()
  const { lang, setLang, T } = useLang()
  const [langOpen, setLangOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)
  const langRef = useRef<HTMLDivElement>(null)
  const userRef = useRef<HTMLDivElement>(null)

  const current = LANGUAGES.find((l) => l.code === lang)!

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false)
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  return (
    <nav className="border-b border-gray-900 bg-gray-950/70 backdrop-blur-xl sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="text-lg tracking-tight group">
            <span className="font-light text-gray-400 group-hover:text-gray-300 transition-colors">Salva</span>
            <span className="font-semibold text-gray-100">Prompt</span>
          </Link>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[10.5px] text-gray-500 border border-gray-800 rounded-full px-2 py-0.5 font-mono">
            <span className="inline-block size-1.5 rounded-full bg-emerald-400" />
            v0.1
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Language selector */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md hover:bg-gray-900 border border-transparent hover:border-gray-800 transition-colors text-sm text-gray-300"
            >
              <span className="text-base leading-none">{current.flag}</span>
              <span className="hidden sm:inline text-xs">{current.label}</span>
              <span className="text-gray-600 text-[10px]">▾</span>
            </button>

            {langOpen && (
              <div className="absolute right-0 top-10 w-44 bg-gray-900 border border-gray-800 rounded-xl shadow-2xl shadow-black/60 overflow-hidden z-20">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    onClick={() => { setLang(l.code as LangCode); setLangOpen(false) }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-gray-800 transition-colors ${
                      l.code === lang ? "text-amber-300 font-medium" : "text-gray-300"
                    }`}
                  >
                    <span className="text-base">{l.flag}</span>
                    <span>{l.label}</span>
                    {l.code === lang && <span className="ml-auto text-amber-300">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {session?.user && (
            <div className="relative" ref={userRef}>
              <button
                onClick={() => setUserOpen(!userOpen)}
                className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-gray-900 border border-transparent hover:border-gray-800 transition-colors"
              >
                {session.user.image && (
                  <Image
                    src={session.user.image}
                    alt={session.user.name ?? ""}
                    width={24}
                    height={24}
                    className="rounded-full ring-1 ring-gray-800"
                  />
                )}
                <span className="text-xs text-gray-300 hidden sm:inline font-mono">{session.username}</span>
                <span className="text-gray-600 text-[10px]">▾</span>
              </button>

              {userOpen && (
                <div className="absolute right-0 top-10 w-48 bg-gray-900 border border-gray-800 rounded-xl shadow-2xl shadow-black/60 overflow-hidden z-20">
                  <div className="px-3 py-2.5 border-b border-gray-800">
                    <p className="text-xs text-gray-500">@</p>
                    <p className="text-sm text-gray-200 font-mono truncate">{session.username}</p>
                  </div>
                  <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="w-full text-left px-3 py-2.5 text-sm text-gray-300 hover:bg-gray-800 hover:text-white transition-colors"
                  >
                    {T.signOut}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
