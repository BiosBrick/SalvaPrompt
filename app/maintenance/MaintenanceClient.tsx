"use client"

import { useEffect, useState } from "react"

type TimeLeft = { days: number; hours: number; minutes: number; seconds: number } | null

function calcTimeLeft(until: string): TimeLeft {
  const diff = new Date(until).getTime() - Date.now()
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 }
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  }
}

function Digit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-gray-900 border border-gray-800 flex items-center justify-center shadow-lg shadow-black/40">
          <span className="text-3xl sm:text-4xl font-mono font-semibold text-gray-100 tabular-nums">
            {String(value).padStart(2, "0")}
          </span>
        </div>
        <div className="absolute inset-x-0 top-1/2 h-px bg-gray-800/80" />
      </div>
      <span className="text-[10px] text-gray-600 font-mono tracking-widest uppercase">{label}</span>
    </div>
  )
}

export function MaintenanceClient({ until }: { until: string | null }) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(until ? calcTimeLeft(until) : null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (!until) return
    const id = setInterval(() => setTimeLeft(calcTimeLeft(until)), 1000)
    return () => clearInterval(id)
  }, [until])

  const done = timeLeft?.days === 0 && timeLeft?.hours === 0 && timeLeft?.minutes === 0 && timeLeft?.seconds === 0

  return (
    <main className="min-h-screen page-bg relative overflow-hidden flex items-center justify-center px-6">
      {/* Background */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(251,191,36,0.06),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(251,191,36,0.04),transparent_55%)]" />
        <div
          className="absolute inset-0 opacity-[0.2]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(ellipse at 50% 50%, black 30%, transparent 80%)",
            WebkitMaskImage: "radial-gradient(ellipse at 50% 50%, black 30%, transparent 80%)",
          }}
        />
      </div>

      <div className="text-center space-y-10 max-w-xl w-full">
        {/* Logo */}
        <div className="flex flex-col items-center gap-4">
          <span className="text-2xl tracking-tight">
            <span className="font-light text-gray-400">Salva</span>
            <span className="font-semibold text-gray-100">Prompt</span>
          </span>
          <div className="inline-flex items-center gap-2 text-[10px] text-gray-500 font-mono tracking-widest uppercase border border-gray-800 rounded-full px-3 py-1">
            <span className="inline-block size-1.5 rounded-full bg-amber-400/80 animate-pulse" />
            manutenzione in corso
          </div>
        </div>

        {/* Titolo */}
        <div className="space-y-3">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-gray-100 leading-tight">
            Stiamo migliorando
            <br />
            <span className="text-amber-300">tutto per te</span>
          </h1>
          <p className="text-gray-400 text-sm leading-relaxed max-w-sm mx-auto">
            SalvaPrompt è temporaneamente offline per manutenzione.
            Torna presto — ne varrà la pena.
          </p>
        </div>

        {/* Countdown */}
        {until && mounted && timeLeft && !done && (
          <div className="flex items-start justify-center gap-3 sm:gap-5">
            <Digit value={timeLeft.days} label="giorni" />
            <span className="text-2xl text-gray-700 font-mono mt-6">:</span>
            <Digit value={timeLeft.hours} label="ore" />
            <span className="text-2xl text-gray-700 font-mono mt-6">:</span>
            <Digit value={timeLeft.minutes} label="minuti" />
            <span className="text-2xl text-gray-700 font-mono mt-6">:</span>
            <Digit value={timeLeft.seconds} label="secondi" />
          </div>
        )}

        {until && mounted && done && (
          <p className="text-amber-300 font-mono text-sm">Quasi pronti — ricarica la pagina!</p>
        )}

        {/* Footer */}
        <p className="text-[11px] text-gray-700 font-mono">
          © salvaprompt · prompts · .prt
        </p>
      </div>
    </main>
  )
}
