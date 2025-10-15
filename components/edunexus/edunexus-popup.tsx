"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "./theme-toggle"
import { Brain, SpellCheck, Headphones, Languages, Puzzle, SettingsIcon, MessageCircle } from "lucide-react"

type ActionKey = "summarize" | "proofread" | "read" | "translate" | "quiz"

const demoOutputs: Record<ActionKey, string> = {
  summarize: "AI Summary: Key points extracted and simplified to improve understanding of the material.",
  proofread: "Proofread Result: Grammar and readability improved while preserving original meaning.",
  read: "TTS Ready: Text has been prepared for high-quality voice playback to aid accessibility.",
  translate: "Translation: Content translated to your selected language while maintaining context.",
  quiz: "Quiz Generated: 5 multiple-choice questions and 10 flashcards based on the content.",
}

const ActionNav = ({
  icon: Icon,
  label,
  href,
  active,
}: {
  icon: React.ComponentType<any>
  label: string
  href: string
  active?: boolean
}) => (
  <Link
    href={href}
    className={cn(
      "glass neon-border rounded-lg p-4 focus-ring-neon transition shadow-none hover:shadow-[0_0_24px] hover-elevate",
      "flex flex-col items-center justify-center gap-2 min-h-24",
      active ? "ring-2 ring-[var(--color-neon)]" : "",
    )}
    role="button"
    aria-pressed={active}
    aria-label={label}
  >
    <Icon className="h-6 w-6 text-[var(--color-primary)]" aria-hidden />
    <span className="text-sm font-medium text-balance">{label}</span>
  </Link>
)

export function EduNexusPopup({ className }: { className?: string }) {
  const [output, setOutput] = useState<string>("AI Output Console: Waiting for an action...")
  const [active, setActive] = useState<ActionKey | null>(null)

  const handleAction = (k: ActionKey) => {
    setActive(k)
    setOutput(demoOutputs[k])
  }

  return (
    <Card
      className={cn("w-[340px] max-w-full glass neon-border relative overflow-hidden", "p-4 rounded-xl", className)}
      role="region"
      aria-label="EduNexus AI popup"
    >
      {/* Header */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            aria-hidden
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: "var(--color-brand)", boxShadow: "0 0 8px var(--color-neon)" }}
          />
          <h1 className="text-base font-semibold text-pretty">EduNexus AI</h1>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/settings"
            className="focus-ring-neon rounded-md p-1 glass neon-border"
            aria-label="Open settings"
          >
            <SettingsIcon className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </header>

      {/* Action Grid */}
      <section className="mt-4 grid grid-cols-2 gap-3" aria-label="Actions">
        <ActionNav icon={Brain} label="Summarize" href="/summarize" active={active === "summarize"} />
        <ActionNav icon={SpellCheck} label="Proofread" href="/proofread" active={active === "proofread"} />
        <ActionNav icon={Headphones} label="Read Aloud" href="/read" active={active === "read"} />
        <ActionNav icon={Languages} label="Translate" href="/translate" active={active === "translate"} />
        <ActionNav icon={Puzzle} label="Generate Quiz" href="/quiz" active={active === "quiz"} />
        {/* Chat with AI button */}
        <ActionNav icon={MessageCircle} label="Chat with AI" href="/chat" />
      </section>

      {/* Output Console */}
      <section className="mt-4">
        <div className="relative">
          <div
            className="glass neon-border rounded-md p-3 h-28 overflow-auto text-sm"
            role="log"
            aria-live="polite"
            aria-label="AI Output Console"
          >
            {output}
          </div>
          <Link
            href="/dashboard"
            className="absolute bottom-2 right-2 text-xs px-2 py-1 rounded-md glass hover-elevate focus-ring-neon"
            aria-label="Open dashboard"
          >
            Dashboard
          </Link>
        </div>
      </section>
    </Card>
  )
}
