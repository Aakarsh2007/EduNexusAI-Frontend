"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Headphones } from "lucide-react"

type Props = {
  text?: string
  label?: string
}

export function ReadAloudButton({ text, label = "content" }: Props) {
  const [speaking, setSpeaking] = useState(false)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  const contentText = useMemo(() => {
    if (text) return text
    const main = typeof window !== "undefined" ? document.querySelector("main") : null
    return (main?.textContent || "").trim().slice(0, 4000)
  }, [text])

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel()
      utteranceRef.current = null
    }
  }, [])

  function handleToggle() {
    try {
      if (!speaking) {
        if (!contentText) return
        const u = new SpeechSynthesisUtterance(contentText)
        utteranceRef.current = u
        u.onend = () => setSpeaking(false)
        u.onerror = () => setSpeaking(false)
        window.speechSynthesis.cancel()
        window.speechSynthesis.speak(u)
        setSpeaking(true)
      } else {
        window.speechSynthesis.cancel()
        setSpeaking(false)
      }
    } catch {
      // keep UI stable
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleToggle}
      aria-label={speaking ? `Stop reading ${label}` : `Read aloud ${label}`}
      className="border-border text-foreground hover:bg-accent/10 bg-transparent"
    >
      {/* Always show the Headphones icon to match the Read Aloud tile */}
      <Headphones className="h-4 w-4" />
      <span className="sr-only">{speaking ? "Stop" : "Read aloud"}</span>
    </Button>
  )
}

export default ReadAloudButton
