"use client"

import { useEffect, useState, useRef } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ReadAloudButton } from "@/components/edunexus/read-aloud-button"
import { InlineChat } from "@/components/edunexus/inline-chat"
import { AskAIFab } from "@/components/edunexus/ask-ai-fab" // Ask AI FAB to toggle inline chat
import { Home, Languages } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useSearchParams } from "next/navigation"

export default function SummarizePage() {
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [history, setHistory] = useState<Array<{ id: string; title: string; createdAt: number }>>([])
  const summaryRef = useRef<HTMLDivElement | null>(null)
  const [saving, setSaving] = useState(false)
  const [openedText, setOpenedText] = useState<string>("")
  const [showChat, setShowChat] = useState(false) // toggle Ask AI inline chat

  useEffect(() => {
    const steps = [15, 35, 60, 85, 100]
    let i = 0
    const t = setInterval(() => {
      setProgress(steps[i])
      i++
      if (i >= steps.length) {
        clearInterval(t)
        setDone(true)
      }
    }, 500)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    try {
      const raw = localStorage.getItem("edunexus_summaries")
      const parsed = JSON.parse(raw || "[]")
      if (Array.isArray(parsed)) {
        setHistory(parsed.sort((a, b) => (b?.createdAt || 0) - (a?.createdAt || 0)))
      } else {
        setHistory([])
      }
    } catch {
      setHistory([])
    }
  }, [])

  const searchParams = useSearchParams()
  useEffect(() => {
    const openId = searchParams.get("open")
    if (openId && history.length > 0) {
      const it = history.find((h) => String(h.id) === String(openId))
      if (it && (it as any).text) {
        setOpenedText((it as any).text as string)
        setProgress(100)
        setDone(true)
      }
    }
  }, [searchParams, history])

  function handleSave() {
    try {
      const text = summaryRef.current?.textContent?.trim() || ""
      if (!text) return
      setSaving(true)
      const now = Date.now()
      const id = String(now)
      const title = `Summary ${new Date(now).toLocaleString()}`
      const raw = localStorage.getItem("edunexus_summaries")
      const list: Array<{ id: string; title: string; createdAt: number; text?: string }> = raw ? JSON.parse(raw) : []
      const next = [{ id, title, createdAt: now, text }, ...list]
      localStorage.setItem("edunexus_summaries", JSON.stringify(next))
      setHistory(Array.isArray(next) ? next.sort((a, b) => b.createdAt - a.createdAt) : [])
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div className="container mx-auto max-w-3xl p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-balance text-2xl font-semibold">Summarizer</h1>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={handleSave} disabled={saving} aria-label="Save summary">
              Save
            </Button>
            <ReadAloudButton label="summary" />
            <Button asChild variant="ghost" size="icon" aria-label="Translate" className="hover-elevate">
              <Link href="/translate">
                <Languages className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon" aria-label="Home" className="hover-elevate">
              <Link href="/popup">
                <Home className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        <Card className="mt-4 bg-card text-card-foreground border-border">
          <CardHeader>
            <CardTitle>{done ? "Summary Ready" : "Generating summary..."}</CardTitle>
          </CardHeader>
          <CardContent>
            {!done ? (
              <div className="flex flex-col items-center justify-center gap-4 py-10">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <div className="w-full rounded-full bg-muted/60">
                  <div
                    className="h-2 rounded-full bg-primary transition-all"
                    style={{ width: `${progress}%` }}
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                  />
                </div>
                <p className="text-sm text-muted-foreground">Analyzing content and extracting key points...</p>
              </div>
            ) : (
              <div ref={summaryRef} className="prose prose-invert:prose-neutral max-w-none text-pretty">
                {openedText ? (
                  <pre className="whitespace-pre-wrap text-sm leading-relaxed">{openedText}</pre>
                ) : (
                  <div>
                    <p className="text-sm text-muted-foreground">Summary</p>
                    <h2 className="text-xl font-medium">Key Takeaways</h2>
                    <ul className="list-disc pl-5 space-y-2">
                      <li>Core concepts distilled into concise bullets.</li>
                      <li>Highlights important definitions and relationships.</li>
                      <li>Provides actionable insights and next steps.</li>
                    </ul>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link href="/mindmap">
              <Button variant="secondary" className="transition hover:translate-y-[-1px]">
                Generate Mindmap
              </Button>
            </Link>
            <Link href="/flashcards">
              <Button className="transition hover:translate-y-[-1px]">Generate Flashcard</Button>
            </Link>
          </div>

          <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary" className="transition hover:translate-y-[-1px]">
                Saved Summaries
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Saved Summaries</DialogTitle>
                <DialogDescription>All summaries you’ve generated.</DialogDescription>
              </DialogHeader>
              <div className="max-h-[50vh] overflow-y-auto">
                {history.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No summaries yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {history.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between rounded-md border border-border p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{item.title || "Untitled summary"}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.createdAt ? new Date(item.createdAt).toLocaleString() : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Link href={`/summarize?open=${item.id}`}>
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
                                localStorage.setItem("edunexus_summaries", JSON.stringify(next))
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

        {showChat && (
          <div className="mt-6">
            <InlineChat prompt="Ask whatever you want regarding this summary" origin="summarize" />
          </div>
        )}
      </div>
      <AskAIFab onClick={() => setShowChat((s) => !s)} />
    </main>
  )
}
