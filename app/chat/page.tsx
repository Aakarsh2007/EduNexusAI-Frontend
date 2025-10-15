"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ReadAloudButton } from "@/components/edunexus/read-aloud-button"
import { Home } from "lucide-react"
import { X } from "lucide-react"

type ChatMessage = { role: "user" | "assistant"; content: string }
type ChatSession = { id: string; title: string; createdAt: number; messages: ChatMessage[] }

export default function ChatPage() {
  const STORAGE_KEY = "edunexus_chat_history"
  const STORAGE_SESSIONS = "edunexus_chat_sessions"
  const initialGreeting: ChatMessage = {
    role: "assistant",
    content: "Hello! I’m EduNexus AI. Ask any doubt—summaries, quizzes, explanations, and more.",
  }

  const [messages, setMessages] = useState<ChatMessage[]>([initialGreeting])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [currentSessionId, setCurrentSessionId] = useState<string>("")
  const endRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SESSIONS)
      const parsed: ChatSession[] = raw ? JSON.parse(raw) : []
      setSessions(parsed)
      if (parsed.length > 0) {
        setCurrentSessionId(parsed[0].id)
        setMessages(parsed[0].messages)
      } else {
        const id = `${Date.now()}`
        const first: ChatSession = {
          id,
          title: `Chat ${new Date().toLocaleString()}`,
          createdAt: Date.now(),
          messages,
        }
        const next = [first, ...parsed]
        setSessions(next)
        localStorage.setItem(STORAGE_SESSIONS, JSON.stringify(next))
        setCurrentSessionId(id)
      }
    } catch {}
  }, [])

  useEffect(() => {
    if (!currentSessionId) return
    try {
      const raw = localStorage.getItem(STORAGE_SESSIONS)
      const parsed: ChatSession[] = raw ? JSON.parse(raw) : []
      const idx = parsed.findIndex((s) => s.id === currentSessionId)
      if (idx >= 0) {
        parsed[idx] = { ...parsed[idx], messages }
        localStorage.setItem(STORAGE_SESSIONS, JSON.stringify(parsed))
        setSessions(parsed)
      }
    } catch {}
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, currentSessionId])

  async function onSend() {
    if (!input.trim()) return
    const user = { role: "user" as const, content: input.trim() }
    setMessages((m) => [...m, user])
    setInput("")
    setSending(true)
    await new Promise((r) => setTimeout(r, 700))
    const assistant: ChatMessage = {
      role: "assistant",
      content: "Thanks! A good approach is: summarize the material, then validate with a quick quiz.",
    }
    setMessages((m) => [...m, assistant])
    setSending(false)
  }

  function onNewChat() {
    const id = `${Date.now()}`
    const session: ChatSession = {
      id,
      title: `Chat ${new Date().toLocaleString()}`,
      createdAt: Date.now(),
      messages: [initialGreeting],
    }
    const next = [session, ...sessions]
    setSessions(next)
    localStorage.setItem(STORAGE_SESSIONS, JSON.stringify(next))
    setCurrentSessionId(id)
    setMessages([initialGreeting])
  }

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div className="container mx-auto max-w-3xl p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-balance text-2xl font-semibold">Chat with AI</h1>
          <div className="flex items-center gap-2">
            <Button onClick={onNewChat} variant="secondary" size="sm" className="hover-elevate">
              New Chat
            </Button>
            <ReadAloudButton label="chat" />
            <Button asChild variant="ghost" size="icon" aria-label="Home" className="hover-elevate">
              <Link href="/popup">
                <Home className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        <Card className="mt-4 bg-card text-card-foreground border-border relative">
          <CardHeader>
            <CardTitle>Welcome</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-h-[50vh] overflow-y-auto rounded-md border border-border p-3">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={m.role === "assistant" ? "text-pretty" : "text-pretty text-primary"}
                  aria-live="polite"
                >
                  <span className="text-muted-foreground">{m.role === "assistant" ? "AI" : "You"}:</span> {m.content}
                </div>
              ))}
              <div ref={endRef} />
            </div>
          </CardContent>
          <CardFooter className="gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask any doubt... (Press Enter to send)"
              aria-label="Ask any doubt"
              disabled={sending}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  onSend()
                }
              }}
            />
            <Button onClick={onSend} disabled={sending} className="hover-elevate">
              {sending ? "Sending…" : "Send"}
            </Button>
          </CardFooter>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="absolute -bottom-10 right-0 hover-elevate"
            onClick={() => setShowHistory((s) => !s)}
          >
            View History
          </Button>
        </Card>

        {showHistory && (
          <div className="mt-6 rounded-lg border bg-card p-4 relative">
            <button
              className="absolute top-2 right-2 p-2 rounded-md hover-elevate"
              aria-label="Close history"
              onClick={() => setShowHistory(false)}
            >
              <X className="h-4 w-4" />
            </button>
            <h2 className="text-sm font-medium mb-3">Chat History</h2>
            <div className="max-h-[40vh] overflow-y-auto space-y-2">
              {sessions.length === 0 ? (
                <p className="text-sm text-muted-foreground">No chats yet.</p>
              ) : (
                sessions.map((s) => (
                  <div key={s.id} className="rounded-md border bg-background p-2 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium">{s.title}</div>
                      <div className="text-xs opacity-70">{new Date(s.createdAt).toLocaleString()}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setCurrentSessionId(s.id)
                          setMessages(s.messages)
                          setShowHistory(false)
                        }}
                      >
                        Open
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          const next = sessions.filter((x) => x.id !== s.id)
                          setSessions(next)
                          localStorage.setItem(STORAGE_SESSIONS, JSON.stringify(next))
                          if (currentSessionId === s.id && next[0]) {
                            setCurrentSessionId(next[0].id)
                            setMessages(next[0].messages)
                          }
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
