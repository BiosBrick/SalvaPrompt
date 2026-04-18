"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useLang } from "./LanguageContext"

type Step = "name" | "visibility" | "creating"

export function OnboardingForm({ username }: { username: string }) {
  const router = useRouter()
  const { T } = useLang()
  const [step, setStep] = useState<Step>("name")
  const [name, setName] = useState("")
  const [isPrivate, setIsPrivate] = useState(false)
  const [error, setError] = useState("")

  const slug = name.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-")
  const preview = slug ? `${slug}-prti` : ""

  const goToVisibility = (e: React.FormEvent) => {
    e.preventDefault()
    if (!slug) return
    setStep("visibility")
  }

  const createVault = async () => {
    setStep("creating")
    setError("")
    try {
      const res = await fetch("/api/repo/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: slug, isPrivate }),
      })
      if (!res.ok) {
        const d = await res.json()
        setError(d.error || T.errorUnknown)
        setStep("visibility")
        return
      }
      const { repo } = await res.json()
      localStorage.setItem("pv_repo", repo)
      router.push("/dashboard")
    } catch {
      setError(T.networkError)
      setStep("visibility")
    }
  }

  const steps = [T.stepName, T.stepVisibility, T.stepCreating]
  const stepIdx = step === "name" ? 0 : step === "visibility" ? 1 : 2

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900/40 p-6 sm:p-8 space-y-6">
      {/* Step indicator */}
      <div className="flex items-center gap-2 text-[10px] font-mono tracking-wider uppercase">
        {steps.map((label, i) => (
          <div key={label} className="flex items-center gap-2">
            {i > 0 && <span className="text-gray-800">·</span>}
            <span className={`inline-flex items-center gap-1.5 ${stepIdx === i ? "text-amber-300" : stepIdx > i ? "text-gray-500" : "text-gray-700"}`}>
              <span className={`inline-block size-1 rounded-full ${stepIdx === i ? "bg-amber-400" : stepIdx > i ? "bg-gray-600" : "bg-gray-800"}`} />
              {label}
            </span>
          </div>
        ))}
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-300 rounded-lg p-3 text-sm">{error}</div>
      )}

      {/* Step 1: Name */}
      {step === "name" && (
        <form onSubmit={goToVisibility} className="space-y-5">
          <div>
            <label className="label">{T.vaultName}</label>
            <input
              autoFocus
              className="input"
              placeholder={T.vaultPlaceholder}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            {preview && (
              <p className="mt-2.5 text-xs text-gray-500 font-mono">
                {T.repoPreview}{" "}
                <span className="text-amber-300/90">{username}/{preview}</span>
              </p>
            )}
          </div>
          <button type="submit" className="btn-primary w-full justify-center py-3" disabled={!slug}>
            {T.continue}
          </button>
        </form>
      )}

      {/* Step 2: Visibility */}
      {step === "visibility" && (
        <div className="space-y-5">
          <div>
            <p className="label mb-3">{T.visibility}</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setIsPrivate(false)}
                className={`rounded-xl p-4 border text-left transition-colors ${
                  !isPrivate
                    ? "border-amber-400/50 bg-amber-400/5"
                    : "border-gray-800 hover:border-gray-700 bg-gray-900/30"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <svg className={`w-4 h-4 ${!isPrivate ? "text-amber-300" : "text-gray-500"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="9" />
                    <path strokeLinecap="round" d="M3 12h18M12 3a15 15 0 010 18M12 3a15 15 0 000 18" />
                  </svg>
                  <span className="font-medium text-gray-100 text-sm">{T.public}</span>
                </div>
                <div className="text-xs text-gray-500 leading-relaxed">{T.publicDesc}</div>
              </button>
              <button
                onClick={() => setIsPrivate(true)}
                className={`rounded-xl p-4 border text-left transition-colors ${
                  isPrivate
                    ? "border-amber-400/50 bg-amber-400/5"
                    : "border-gray-800 hover:border-gray-700 bg-gray-900/30"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <svg className={`w-4 h-4 ${isPrivate ? "text-amber-300" : "text-gray-500"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path strokeLinecap="round" d="M8 11V7a4 4 0 018 0v4" />
                  </svg>
                  <span className="font-medium text-gray-100 text-sm">{T.private}</span>
                </div>
                <div className="text-xs text-gray-500 leading-relaxed">{T.privateDesc}</div>
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-gray-800 bg-gray-950/50 p-3 text-xs space-y-1">
            <p className="text-gray-500">{T.willCreate}</p>
            <p className="font-mono text-amber-300/90">
              {username}/{preview}{" "}
              <span className="text-gray-600">({isPrivate ? T.private.toLowerCase() : T.public.toLowerCase()})</span>
            </p>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep("name")} className="btn-ghost flex-1 justify-center">{T.back2}</button>
            <button onClick={createVault} className="btn-primary flex-1 justify-center">{T.createVault}</button>
          </div>
        </div>
      )}

      {/* Step 3: Creating */}
      {step === "creating" && (
        <div className="text-center py-10 space-y-4">
          <div className="inline-flex items-center gap-1.5">
            <span className="inline-block size-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="inline-block size-1.5 rounded-full bg-amber-400 animate-pulse [animation-delay:150ms]" />
            <span className="inline-block size-1.5 rounded-full bg-amber-400 animate-pulse [animation-delay:300ms]" />
          </div>
          <p className="text-gray-100 font-medium">{T.creating}</p>
          <p className="text-gray-500 text-sm">{T.creatingDesc}</p>
        </div>
      )}
    </div>
  )
}
