"use client"
import Link from "next/link"
import { Home, Languages, Loader2, X } from "lucide-react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { ReadAloudButton } from "@/components/edunexus/read-aloud-button"
import { Button } from "@/components/ui/button"
import React from "react"
import { useSearchParams } from "next/navigation"
import InlineChat from "@/components/edunexus/inline-chat"
import { AskAIFab } from "@/components/edunexus/ask-ai-fab" // Ask AI FAB toggle

export default function FlashcardsPage() {
  const [showHistory, setShowHistory] = React.useState(false)
  const [showChat, setShowChat] = React.useState(false) // toggle Ask AI inline chat
  const [history, setHistory] = React.useState<Array<{ id: string; title: string; createdAt: number }>>([])
  const [progress, setProgress] = React.useState(0)
  const [done, setDone] = React.useState(false)
  const searchParams = useSearchParams()
  const [openedTitle, setOpenedTitle] = React.useState<string>("")

  const handleSave = React.useCallback(() => {
    const now = Date.now()
    const item = { id: String(now), title: `Flashcards ${new Date(now).toLocaleString()}`, createdAt: now }
    const next = [item, ...history]
    setHistory(next)
    try {
      localStorage.setItem("edunexus_flashcards", JSON.stringify(next))
    } catch {}
  }, [history])

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem("edunexus_flashcards")
      setHistory(raw ? JSON.parse(raw) : [])
    } catch {}
  }, [])

  React.useEffect(() => {
    const id = setInterval(() => {
      setProgress((p) => (p >= 100 ? 100 : p + 8))
      if (progress >= 100) {
        setDone(true)
      }
    }, 280)
    return () => clearInterval(id)
  }, [progress])

  React.useEffect(() => {
    const openId = searchParams.get("open")
    if (openId && history.length > 0) {
      const it = history.find((h) => String(h.id) === String(openId))
      if (it) {
        setOpenedTitle(it.title)
        setDone(true)
        setProgress(100)
      }
    }
  }, [searchParams, history])

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <header className="flex items-center justify-between p-4">
        <h1 className="text-lg font-semibold">Flashcards</h1>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="secondary" onClick={handleSave} aria-label="Save flashcards">
            Save
          </Button>
          <ReadAloudButton label="flashcards" />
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
      </header>

      <section className="p-4 grid gap-4 max-w-2xl mx-auto">
        <Card className="bg-card border border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              {done ? (openedTitle ? `Loaded: ${openedTitle}` : "Flashcards Ready") : "Generating flashcards..."}
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              This may take a few moments. You can continue working; we’ll keep this updated.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-2 w-full overflow-hidden rounded bg-muted">
              <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="hover-elevate"
            onClick={() => setShowHistory((s) => !s)}
          >
            Saved Flashcards
          </Button>
        </div>

        {showHistory && (
          <div className="rounded-lg border bg-card p-4 relative">
            <button
              className="absolute top-2 right-2 p-2 rounded-md hover-elevate"
              aria-label="Close history"
              onClick={() => setShowHistory(false)}
            >
              <X className="h-4 w-4" />
            </button>
            <h2 className="text-sm font-medium mb-3">Flashcards History</h2>
            <div className="space-y-2 max-h-[40vh] overflow-y-auto">
              {history.length === 0 ? (
                <p className="text-sm text-muted-foreground">No flashcards yet.</p>
              ) : (
                history.map((h) => (
                  <div key={h.id} className="p-2 rounded-md border bg-background flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium">{h.title}</div>
                      <div className="text-xs opacity-70">{new Date(h.createdAt).toLocaleString()}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/flashcards?open=${h.id}`} className="text-sm underline">
                        Open
                      </Link>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          const next = history.filter((x) => x.id !== h.id)
                          setHistory(next)
                          try {
                            localStorage.setItem("edunexus_flashcards", JSON.stringify(next))
                          } catch {}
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

        {showChat && <InlineChat prompt="Ask whatever you want regarding these flashcards" origin="flashcards" />}
        <AskAIFab onClick={() => setShowChat((s) => !s)} />
      </section>
    </main>
  )
}
