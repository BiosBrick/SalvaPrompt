"use client"

import { createContext, useContext, useEffect, useState } from "react"
import { LangCode, t, LANGUAGES } from "@/lib/i18n"

interface LangCtx {
  lang: LangCode
  setLang: (l: LangCode) => void
  T: Record<string, string>
}

const LanguageContext = createContext<LangCtx>({
  lang: "it",
  setLang: () => {},
  T: t.it,
})

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LangCode>("it")

  useEffect(() => {
    const saved = localStorage.getItem("pv_lang") as LangCode | null
    if (saved && LANGUAGES.find((l) => l.code === saved)) setLangState(saved)
  }, [])

  const setLang = (l: LangCode) => {
    setLangState(l)
    localStorage.setItem("pv_lang", l)
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, T: t[lang] }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLang() {
  return useContext(LanguageContext)
}
