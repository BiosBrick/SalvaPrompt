"use client"

import { useEffect, useState } from "react"

const COOKIE_KEY = "sp_cookie_consent"

export function CookieBanner() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (window.location.pathname === "/maintenance") return
    const consent = localStorage.getItem(COOKIE_KEY)
    if (!consent) setVisible(true)
  }, [])

  function accept() {
    localStorage.setItem(COOKIE_KEY, "accepted")
    setVisible(false)
  }

  function reject() {
    localStorage.setItem(COOKIE_KEY, "rejected")
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6">
      <div className="max-w-2xl mx-auto bg-gray-950 border border-gray-800 rounded-xl shadow-2xl shadow-black/60 p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex-1 space-y-1">
          <p className="text-sm font-medium text-gray-100">🍪 Questo sito usa i cookie</p>
          <p className="text-xs text-gray-400 leading-relaxed">
            Utilizziamo cookie tecnici necessari per il funzionamento del login e della sessione.
            Nessun cookie di profilazione o tracciamento.{" "}
            {process.env.NEXT_PUBLIC_PRIVACY_POLICY_URL !== "false" && process.env.NEXT_PUBLIC_PRIVACY_POLICY_URL && (
              <a
                href={process.env.NEXT_PUBLIC_PRIVACY_POLICY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 hover:underline"
              >
                Privacy Policy
              </a>
            )}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={reject}
            className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 hover:border-gray-600 hover:text-gray-100 transition-colors text-xs font-medium"
          >
            Rifiuta
          </button>
          <button
            onClick={accept}
            className="px-4 py-2 rounded-lg bg-amber-400 text-gray-950 hover:bg-amber-300 transition-colors text-xs font-medium"
          >
            Accetta
          </button>
        </div>
      </div>
    </div>
  )
}
