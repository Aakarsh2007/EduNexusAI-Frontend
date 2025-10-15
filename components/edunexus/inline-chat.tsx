"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type ChatMessage = { role: "user" | "assistant"; content: string }
type ChatSession = { id: string; title: string; createdAt: number; messages: ChatMessage[]; origin?: string }

const InlineChat = ({
  prompt = "Ask whatever you want...",
  origin = "inline",
}: {
  prompt?: string
  origin?: string
}) => {
  const STORAGE = "edunexus_chat_sessions"
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "I’m EduNexus AI. " + prompt },
  ])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [sessionId, setSessionId] = useState<string>("")

  // Load or create a new session for this inline chat instance
  useEffect(() => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    setSessionId(id)
    // Append new empty session
    try {
      const raw = localStorage.getItem(STORAGE)
      const sessions: ChatSession[] = raw ? JSON.parse(raw) : []
      const newSession: ChatSession = {
        id,
        title: `Chat ${new Date().toLocaleString()}`,
        createdAt: Date.now(),
        messages: [{ role: "assistant", content: "I’m EduNexus AI. " + prompt }],
        origin,
      }
      localStorage.setItem(STORAGE, JSON.stringify([newSession, ...sessions]))
    } catch {}
  }, [origin, prompt])

  // Persist current session on every message change
  useEffect(() => {
    if (!sessionId) return
    try {
      const raw = localStorage.getItem(STORAGE)
      const sessions: ChatSession[] = raw ? JSON.parse(raw) : []
      const idx = sessions.findIndex((s) => s.id === sessionId)
      if (idx >= 0) {
        sessions[idx] = { ...sessions[idx], messages }
        localStorage.setItem(STORAGE, JSON.stringify(sessions))
      }
    } catch {}
  }, [messages, sessionId])

  async function onSend() {
    if (!input.trim()) return
    const user = { role: "user" as const, content: input.trim() }
    setMessages((m) => [...m, user])
    setInput("")
    setSending(true)
    await new Promise((r) => setTimeout(r, 600))
    setMessages((m) => [
      ...m,
      { role: "assistant", content: "Thanks! Here are some insights related to your current content." },
    ])
    setSending(false)
  }

  return (
    <Card className="bg-card text-card-foreground border-border">
      <CardHeader>
        <CardTitle className="text-sm">Ask AI</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="max-h-[40vh] overflow-y-auto rounded-md border border-border p-3">
          {messages.map((m, i) => (
            <div key={i} className={m.role === "assistant" ? "text-pretty" : "text-pretty text-primary"}>
              <span className="text-muted-foreground">{m.role === "assistant" ? "AI" : "You"}:</span> {m.content}
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={prompt}
          aria-label="Ask AI"
          disabled={sending}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              onSend()
            }
          }}
        />
        <Button onClick={onSend} disabled={sending}>
          {sending ? "Sending…" : "Send"}
        </Button>
      </CardFooter>
    </Card>
  )
}

export { InlineChat }
export default InlineChat
