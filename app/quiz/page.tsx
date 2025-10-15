"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ReadAloudButton } from "@/components/edunexus/read-aloud-button"
import InlineChat from "@/components/edunexus/inline-chat"
import { AskAIFab } from "@/components/edunexus/ask-ai-fab" // Ask AI FAB for toggle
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

export default function QuizPage() {
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const [history, setHistory] = useState<Array<{ id: string; title?: string; createdAt?: number; content?: string }>>(
    [],
  )
  const [saved, setSaved] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [openedContent, setOpenedContent] = useState<string>("")
  const [showChat, setShowChat] = useState(false) // toggle Ask AI inline chat
  const quizRef = useRef<HTMLDivElement | null>(null)
  const searchParams = useSearchParams()

  useEffect(() => {
    const steps = [10, 30, 55, 80, 100]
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
      const raw = localStorage.getItem("edunexus_quizzes")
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

  useEffect(() => {
    const openId = searchParams.get("open")
    if (openId && history.length > 0) {
      const it = history.find((h) => String(h.id) === String(openId))
      const text = (it?.content || "") as string
      if (text) {
        setOpenedContent(text)
        setProgress(100)
        setDone(true)
      }
    }
  }, [searchParams, history])

  function handleSaveQuiz() {
    if (!done) return
    const content = quizRef.current?.innerText?.trim() || ""
    const now = Date.now()
    const id = String(now)
    const title = `Quiz ${new Date(now).toLocaleString()}`
    try {
      const raw = localStorage.getItem("edunexus_quizzes")
      const list: Array<{ id: string; title?: string; createdAt?: number; content?: string }> = raw
        ? JSON.parse(raw)
        : []
      const next = [{ id, title, createdAt: now, content }, ...list]
      localStorage.setItem("edunexus_quizzes", JSON.stringify(next))
      setHistory(next)
      setSaved(true)
    } catch (e) {
      console.log("[v0] Failed to save quiz:", e)
    }
  }

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div className="container mx-auto max-w-3xl p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-balance text-2xl font-semibold">Quiz Generator</h1>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="secondary"
              onClick={handleSaveQuiz}
              disabled={!done || saved}
              aria-disabled={!done || saved}
              aria-label="Save quiz"
            >
              Save
            </Button>
            <ReadAloudButton label="quiz" />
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
            <CardTitle>{done ? "Quiz Ready" : "Generating quiz..."}</CardTitle>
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
                <p className="text-sm text-muted-foreground">Creating varied questions and validating answers...</p>
              </div>
            ) : openedContent ? (
              <pre className="whitespace-pre-wrap text-sm leading-relaxed">{openedContent}</pre>
            ) : (
              <div ref={quizRef} id="quiz-output" className="space-y-4">
                <div className="rounded-md border border-border p-4">
                  <p className="font-medium">1) What is the central idea discussed?</p>
                  <ul className="mt-2 list-disc pl-5 text-muted-foreground">
                    <li>Option A</li>
                    <li>Option B</li>
                    <li>Option C</li>
                    <li>Option D</li>
                  </ul>
                </div>
                <div className="rounded-md border border-border p-4">
                  <p className="font-medium">2) Which statement is true?</p>
                  <ul className="mt-2 list-disc pl-5 text-muted-foreground">
                    <li>Statement A</li>
                    <li>Statement B</li>
                    <li>Statement C</li>
                    <li>Statement D</li>
                  </ul>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mt-4 flex items-center justify-end gap-2">
          <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary" className="transition hover:translate-y-[-1px] bg-transparent">
                Saved Quizes
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Saved Quizes</DialogTitle>
                <DialogDescription>Your saved quizzes.</DialogDescription>
              </DialogHeader>
              <div className="max-h-[50vh] overflow-y-auto">
                {history.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No quizzes yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {history.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between rounded-md border border-border p-3"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{item.title || "Untitled quiz"}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.createdAt ? new Date(item.createdAt).toLocaleString() : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Link href={`/quiz?open=${item.id}`}>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="shrink-0"
                              onClick={() => setHistoryOpen(false)}
                            >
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
                                localStorage.setItem("edunexus_quizzes", JSON.stringify(next))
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
            <InlineChat prompt="Ask whatever you want regarding this quiz" origin="quiz" />
          </div>
        )}
      </div>
      <AskAIFab onClick={() => setShowChat((s) => !s)} />
    </main>
  )
}
