"use client"

import { useLang } from "./LanguageContext"

export function OnboardingHeader() {
  const { T } = useLang()
  return (
    <div className="text-center">
      <div className="inline-flex items-center gap-2 text-[10px] text-gray-500 font-mono tracking-[0.2em] uppercase mb-4">
        <span className="h-px w-6 bg-gray-700" />
        welcome
        <span className="h-px w-6 bg-gray-700" />
      </div>
      <h1 className="text-4xl tracking-tight">
        <span className="font-light text-gray-400">Salva</span>
        <span className="font-semibold text-gray-100">Prompt</span>
      </h1>
      <p className="mt-3 text-gray-400 text-[15px]">{T.onboardingSubtitle}</p>
    </div>
  )
}
