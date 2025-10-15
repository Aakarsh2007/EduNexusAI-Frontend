"use client"

import { useEffect, useState, useRef } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ReadAloudButton } from "@/components/edunexus/read-aloud-button"
import { AskAIFab } from "@/components/edunexus/ask-ai-fab"
import { InlineChat } from "@/components/edunexus/inline-chat"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useSearchParams } from "next/navigation"
import { Home } from "lucide-react"

export default function TranslatePage() {
  const [done, setDone] = useState(false)
  const [showChat, setShowChat] = useState(false) // toggle inline chat
  const [saving, setSaving] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [history, setHistory] = useState<Array<{ id: string; title: string; createdAt: number; text?: string }>>([])
  const [openedText, setOpenedText] = useState<string>("")
  const searchParams = useSearchParams()
  const translationRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const t = setTimeout(() => setDone(true), 2200)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    try {
      const raw = localStorage.getItem("edunexus_translations")
      const parsed = JSON.parse(raw || "[]")
      setHistory(Array.isArray(parsed) ? parsed.sort((a, b) => (b?.createdAt || 0) - (a?.createdAt || 0)) : [])
    } catch {
      setHistory([])
    }
  }, [])

  useEffect(() => {
    const openId = searchParams.get("open")
    if (openId && history.length > 0) {
      const it = history.find((h) => String(h.id) === String(openId))
      if (it?.text) {
        setOpenedText(it.text)
        setDone(true)
      }
    }
  }, [searchParams, history])

  function handleSave() {
    const text = (openedText || translationRef.current?.textContent || "").trim()
    if (!text) return
    setSaving(true)
    try {
      const now = Date.now()
      const id = String(now)
      const title = `Translation ${new Date(now).toLocaleString()}`
      const raw = localStorage.getItem("edunexus_translations")
      const list: Array<{ id: string; title: string; createdAt: number; text?: string }> = raw ? JSON.parse(raw) : []
      const next = [{ id, title, createdAt: now, text }, ...list]
      localStorage.setItem("edunexus_translations", JSON.stringify(next))
      setHistory(next.sort((a, b) => (b?.createdAt || 0) - (a?.createdAt || 0)))
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div className="container mx-auto max-w-3xl p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-balance text-2xl font-semibold">Translate</h1>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={handleSave} disabled={saving} aria-label="Save translation">
              Save
            </Button>
            <ReadAloudButton label="translation" />
            <Button asChild variant="ghost" size="icon" aria-label="Home">
              <Link href="/popup">
                <Home className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        <Card className="mt-4 bg-card text-card-foreground border-border">
          <CardHeader>
            <CardTitle>{done ? "Translation Ready" : "Translating content..."}</CardTitle>
          </CardHeader>
          <CardContent>
            {!done ? (
              <div className="flex flex-col items-center justify-center gap-4 py-10">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <p className="text-sm text-muted-foreground">Preserving meaning and context across languages…</p>
              </div>
            ) : (
              <div className="space-y-2" ref={translationRef}>
                <p className="text-sm text-muted-foreground">Original: “Knowledge is power.”</p>
                {openedText ? (
                  <p className="text-pretty whitespace-pre-wrap">{openedText}</p>
                ) : (
                  <p className="text-pretty">Translated: “El conocimiento es poder.”</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mt-4 flex items-center justify-end">
          <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary" className="transition hover:translate-y-[-1px]">
                Saved Translations
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Saved Translations</DialogTitle>
                <DialogDescription>Your saved translations.</DialogDescription>
              </DialogHeader>
              <div className="max-h-[50vh] overflow-y-auto">
                {history.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No translations yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {history.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between rounded-md border border-border p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{item.title || "Untitled translation"}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.createdAt ? new Date(item.createdAt).toLocaleString() : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Link href={`/translate?open=${item.id}`}>
                            <Button size="sm" variant="ghost" onClick={() => setHistoryOpen(false)}>
                              Open
                            </Button>
                          </Link>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              const next = history.filter((h) => h.id !== item.id)
                              setHistory(next)
                              try {
                                localStorage.setItem("edunexus_translations", JSON.stringify(next))
                              } catch {}
                            }}
                          >
                            Delete
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {showChat && <InlineChat prompt="Ask whatever you want regarding this translation" origin="translate" />}
      </div>
      <AskAIFab onClick={() => setShowChat((s) => !s)} />
    </main>
  )
}
