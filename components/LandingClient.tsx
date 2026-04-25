"use client"

import { signIn } from "next-auth/react"
import { useLang } from "./LanguageContext"
import { LANGUAGES, LangCode } from "@/lib/i18n"
import { useState } from "react"

const stripEmoji = (s: string) => s.replace(/^[^\p{L}]+/u, "").trim()

const CONSENT_KEY = "sp_consent_v1"

export function LandingClient({ enableBitbucket = true }: { enableBitbucket?: boolean }) {
  const { lang, setLang, T } = useLang()
  const [langOpen, setLangOpen] = useState(false)
  const [pendingProvider, setPendingProvider] = useState<"github" | "bitbucket" | null>(null)

  const requestSignIn = (provider: "github" | "bitbucket") => {
    if (typeof window !== "undefined" && localStorage.getItem(CONSENT_KEY) === "accepted") {
      signIn(provider, { callbackUrl: "/dashboard" })
    } else {
      setPendingProvider(provider)
    }
  }

  const handleAccept = () => {
    if (typeof window !== "undefined") localStorage.setItem(CONSENT_KEY, "accepted")
    if (pendingProvider) signIn(pendingProvider, { callbackUrl: "/dashboard" })
    setPendingProvider(null)
  }

  const handleDecline = () => setPendingProvider(null)
  const current = LANGUAGES.find((l) => l.code === lang)!
  const features = [T.feature1, T.feature2].map(stripEmoji)

  const consentPoints = [T.consent1, T.consent2, T.consent3, T.consent4, T.consent5, T.consent6]

  return (
    <main className="min-h-screen relative overflow-hidden">
      {/* Background layers */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(251,191,36,0.07),transparent_55%)]" />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage:
              "radial-gradient(ellipse at 50% 40%, black 40%, transparent 80%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at 50% 40%, black 40%, transparent 80%)",
          }}
        />
      </div>

      {/* Top bar */}
      <header className="flex items-center justify-between px-6 md:px-10 py-5">
        <div className="flex items-center gap-3">
          <span className="text-lg tracking-tight">
            <span className="font-light text-gray-400">Salva</span>
            <span className="font-semibold text-gray-100">Prompt</span>
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[10.5px] text-gray-500 border border-gray-800 rounded-full px-2 py-0.5 font-mono">
            <span className="inline-block size-1.5 rounded-full bg-emerald-400" />
            1.01
          </span>
        </div>

        <div className="relative">
          <button
            onClick={() => setLangOpen(!langOpen)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-gray-900/60 border border-gray-800 hover:border-gray-700 transition-colors text-xs text-gray-300"
          >
            <span>{current.flag}</span>
            <span className="hidden sm:inline">{current.label}</span>
            <span className="text-gray-600 text-[10px]">▾</span>
          </button>
          {langOpen && (
            <div className="absolute right-0 top-10 w-44 bg-gray-900 border border-gray-700 rounded-xl shadow-xl overflow-hidden z-20">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => {
                    setLang(l.code as LangCode)
                    setLangOpen(false)
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-gray-800 transition-colors ${
                    l.code === lang ? "text-amber-300 font-medium" : "text-gray-300"
                  }`}
                >
                  <span>{l.flag}</span>
                  <span>{l.label}</span>
                  {l.code === lang && <span className="ml-auto">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="px-6 md:px-10 pt-6 md:pt-14 pb-20">
        <div className="mx-auto max-w-6xl grid lg:grid-cols-[1.05fr_1fr] gap-14 lg:gap-20 items-start">
          {/* LEFT: copy + CTA */}
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-[11px] text-gray-500 font-mono tracking-wider uppercase mb-6">
              <span className="h-px w-6 bg-gray-700" />
              prompts · .prt
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-[56px] font-semibold tracking-tight leading-[1.03] text-gray-100">
              {T.landingSubtitle}
            </h1>

            <ul className="mt-10 space-y-3.5 text-[15px] text-gray-400">
              {features.map((f, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-[9px] inline-block size-1 rounded-full bg-amber-400/80 shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-col gap-3 sm:max-w-xs">
              <button
                onClick={() => requestSignIn("github")}
                className="group inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg bg-gray-100 text-gray-950 font-medium hover:bg-white transition-colors text-[15px] shadow-[0_1px_0_rgba(255,255,255,0.15)_inset]"
              >
                <svg className="w-[18px] h-[18px]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
                {T.signInGithub}
                <span className="text-gray-400 transition-transform group-hover:translate-x-0.5">→</span>
              </button>
              {enableBitbucket && (
                <button
                  onClick={() => requestSignIn("bitbucket")}
                  className="group inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg font-medium transition-colors text-[15px] text-white"
                  style={{ backgroundColor: "#0052CC" }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = "#0065FF")}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = "#0052CC")}
                >
                  <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M.778 1.213a.768.768 0 0 0-.768.892l3.263 19.81c.084.5.515.868 1.022.873H19.95a.772.772 0 0 0 .77-.646l3.27-20.03a.768.768 0 0 0-.768-.891zM14.52 15.53H9.522L8.17 8.466h7.561z"/>
                  </svg>
                  {T.signInBitbucket}
                  <span className="text-white/70 transition-transform group-hover:translate-x-0.5">→</span>
                </button>
              )}
            </div>

            <div className="mt-8 space-y-1 text-xs text-gray-500 leading-relaxed">
              <p>{T.privacyLine1}</p>
              <p>{T.privacyLine2}</p>
            </div>

            <p className="mt-3 text-[11px] text-gray-600">
              {T.landingNote}{" "}
              <code className="text-gray-500 font-mono">salvaprompt-data</code>{" "}
              {T.landingNote2}
            </p>

            <div className="mt-5 rounded-lg border border-gray-800 bg-gray-950/50 px-4 py-3">
              <p className="text-[10.5px] text-gray-500 leading-[1.7]">
                {T.disclaimer}
              </p>
            </div>
          </div>

          {/* RIGHT: file preview */}
          <div className="relative lg:mt-4">
            <div className="hidden lg:flex absolute -top-7 left-0 items-center gap-2 text-[10px] text-amber-400/80 font-mono tracking-[0.2em] uppercase">
              <span className="h-px w-8 bg-amber-400/40" />
              example
            </div>

            <div className="relative rounded-xl bg-gray-950/80 border border-gray-800 shadow-2xl shadow-black/60 overflow-hidden backdrop-blur">
              {/* Tab bar */}
              <div className="flex items-center gap-2 px-3.5 py-2.5 border-b border-gray-800 bg-gray-900/60">
                <div className="flex gap-1.5">
                  <span className="size-2.5 rounded-full bg-gray-700" />
                  <span className="size-2.5 rounded-full bg-gray-700" />
                  <span className="size-2.5 rounded-full bg-gray-700" />
                </div>
                <span className="ml-3 text-[11.5px] text-gray-400 font-mono">
                  email-rewriter<span className="text-gray-600">.prt</span>
                </span>
                <span className="ml-auto text-[10px] text-gray-600 font-mono">main</span>
              </div>

              {/* File body with line numbers */}
              <div className="font-mono text-[12.5px] leading-[1.75] flex">
                <div className="shrink-0 select-none text-right text-gray-700 py-4 px-3 border-r border-gray-800/80 bg-gray-950/50">
                  {Array.from({ length: 14 }, (_, i) => (
                    <div key={i}>{i + 1}</div>
                  ))}
                </div>
                <div className="py-4 px-4 text-gray-300 whitespace-pre overflow-hidden">
                  <div><span className="text-gray-600">title</span><span className="text-gray-500">:</span>     <span className="text-amber-300">Email rewriter</span></div>
                  <div><span className="text-gray-600">model</span><span className="text-gray-500">:</span>     <span className="text-gray-400">claude-sonnet-4</span></div>
                  <div><span className="text-gray-600">temp</span><span className="text-gray-500">:</span>      <span className="text-sky-300">0.7</span></div>
                  <div><span className="text-gray-600">tags</span><span className="text-gray-500">:</span>      <span className="text-gray-400">[writing, email]</span></div>
                  <div>&nbsp;</div>
                  <div><span className="text-gray-600"># system</span></div>
                  <div>You rewrite emails to be</div>
                  <div>clearer and more direct —</div>
                  <div>without losing the sender's</div>
                  <div>voice.</div>
                  <div>&nbsp;</div>
                  <div><span className="text-gray-600"># user</span></div>
                  <div><span className="text-emerald-300">{"{{email}}"}</span></div>
                  <div>&nbsp;</div>
                </div>
              </div>

              {/* Footer bar */}
              <div className="flex items-center justify-between px-3.5 py-2 border-t border-gray-800 bg-gray-900/50 text-[10.5px] text-gray-500 font-mono">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block size-1.5 rounded-full bg-emerald-400/80" />
                  saved · committed
                </span>
                <span className="text-gray-600">14 lines · utf-8</span>
              </div>
            </div>

            {/* subtle "folder" card behind (depth) */}
            <div className="absolute -z-10 inset-0 translate-x-3 translate-y-3 rounded-xl border border-gray-800/60 bg-gray-900/20" />
          </div>
        </div>

        {/* Bottom strip: bonafide signals */}
        <div className="mx-auto max-w-6xl mt-20 pt-6 border-t border-gray-900 flex flex-wrap items-center justify-between gap-4 text-[11px] text-gray-600 font-mono">
          <span>© salvaprompt · open format · stored in your vault</span>
          <span className="flex items-center gap-4">
            <span>.prt</span>
            <span className="text-gray-800">·</span>
            <span>plain text</span>
            <span className="text-gray-800">·</span>
            <span>portable</span>
          </span>
        </div>
      </section>

      {/* Consent modal */}
      {pendingProvider && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={handleDecline}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl bg-gray-950 border border-gray-800 shadow-2xl shadow-black/80 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 pt-6 pb-4 border-b border-gray-800/60">
              <div className="flex items-center gap-2.5 mb-1">
                <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-amber-400/10 border border-amber-400/20">
                  <svg className="w-3.5 h-3.5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
                  </svg>
                </div>
                <h2 className="text-base font-semibold text-gray-100">{T.consentTitle}</h2>
              </div>
              <p className="text-[12px] text-gray-500 leading-relaxed">{T.consentIntro}</p>
            </div>

            {/* Points */}
            <div className="px-6 py-4 space-y-3 max-h-[50vh] overflow-y-auto">
              {consentPoints.map((point, i) => (
                <div key={i} className="flex items-start gap-3">
                  <span className="mt-[5px] shrink-0 inline-block size-1 rounded-full bg-amber-400/70" />
                  <p className="text-[12.5px] text-gray-400 leading-relaxed">{point}</p>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="px-6 py-4 border-t border-gray-800/60 flex gap-2.5 justify-end">
              <button
                onClick={handleDecline}
                className="px-4 py-2 rounded-lg border border-gray-800 text-gray-500 hover:text-gray-300 hover:border-gray-700 transition-colors text-sm"
              >
                {T.consentDecline}
              </button>
              <button
                onClick={handleAccept}
                className="px-5 py-2 rounded-lg bg-amber-400 text-gray-950 font-semibold hover:bg-amber-300 transition-colors text-sm shadow-[0_1px_0_rgba(255,255,255,0.2)_inset]"
              >
                {T.consentAccept}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
