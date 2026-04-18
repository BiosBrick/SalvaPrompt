"use client"

import { useLang } from "./LanguageContext"
import { BackLink } from "./BackLink"

export function NewVaultHeader() {
  const { T } = useLang()
  return (
    <div>
      <BackLink />
      <div className="mt-6">
        <div className="inline-flex items-center gap-2 text-[11px] text-gray-500 font-mono tracking-wider uppercase mb-3">
          <span className="h-px w-6 bg-gray-700" />
          new vault · github repo
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-gray-100 leading-tight">
          {T.newVault}
        </h1>
      </div>
    </div>
  )
}
