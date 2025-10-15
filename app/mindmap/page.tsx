"use client"

import { useEffect } from "react"
import { useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Loader2, Home, Languages } from "lucide-react"
import ReadAloudButton from "@/components/edunexus/read-aloud-button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import InlineChat from "@/components/edunexus/inline-chat"
import { AskAIFab } from "@/components/edunexus/ask-ai-fab" // Ask AI FAB

export default function MindmapGeneratingPage() {
  const [progress, setProgress] = useState(0)
  const [saved, setSaved] = useState<Array<{ id: string; title: string; createdAt: number }>>([])
  const [historyOpen, setHistoryOpen] = useState(false)
  const [openedTitle, setOpenedTitle] = useState<string>("")
  const [showChat, setShowChat] = useState(false) // toggle Ask AI inline chat
  const searchParams = useSearchParams()

  useEffect(() => {
    const id = setInterval(() => setProgress((p) => (p >= 100 ? 100 : p + 8)), 280)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    try {
      const raw = localStorage.getItem("edunexus_mindmaps")
      setSaved(raw ? JSON.parse(raw) : [])
    } catch {}
  }, [])

  useEffect(() => {
    const openId = searchParams.get("open")
    if (openId && saved.length > 0) {
      const it = saved.find((s) => String(s.id) === String(openId))
      if (it) {
        setOpenedTitle(it.title)
        setProgress(100 as any)
      }
    }
  }, [searchParams, saved])

  function handleSave() {
    const now = Date.now()
    const item = { id: String(now), title: `Mindmap ${new Date(now).toLocaleString()}`, createdAt: now }
    const next = [item, ...saved]
    setSaved(next)
    try {
      localStorage.setItem("edunexus_mindmaps", JSON.stringify(next))
    } catch {}
  }

  return (
    <main className="min-h-[100dvh] bg-background text-foreground">
      <div className="mx-auto w-full max-w-3xl px-4 py-6">
        {/* header */}
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-balance text-2xl font-semibold">Mindmap</h1>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={handleSave} aria-label="Save mindmap">
              Save
            </Button>
            <ReadAloudButton label="mindmap generation" />
            <Link href="/translate" aria-label="Translate">
              <Button variant="ghost" size="icon">
                <Languages className="h-5 w-5" />
                <span className="sr-only">Translate</span>
              </Button>
            </Link>
            <Link href="/popup" aria-label="Go to home">
              <Button variant="ghost" size="icon">
                <Home className="h-5 w-5" />
                <span className="sr-only">Home</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* generating card */}
        <Card className="bg-card border border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              {openedTitle ? `Loaded: ${openedTitle}` : "Generating mindmap..."}
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              This may take a few moments. You can keep working elsewhere; we’ll keep this page updated.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-2 w-full overflow-hidden rounded bg-muted">
              <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
            </div>
          </CardContent>
        </Card>

        {/* Saved Mindmaps button below with dialog */}
        <div className="mt-4 flex items-center justify-end">
          <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary" className="transition hover:translate-y-[-1px]">
                Saved Mindmaps
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-background text-foreground border-border">
              <DialogHeader>
                <DialogTitle>Saved Mindmaps</DialogTitle>
              </DialogHeader>
              <div className="max-h-[50vh] overflow-auto pr-2">
                {saved.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No mindmaps yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {saved.map((m) => (
                      <li key={m.id} className="rounded-md border border-border p-3 bg-card">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <div className="text-sm font-medium">{m.title}</div>
                            <div className="text-xs text-muted-foreground">
                              {new Date(m.createdAt).toLocaleString()}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Link href={`/mindmap?open=${m.id}`}>
                              <Button size="sm" variant="ghost" onClick={() => setHistoryOpen(false)}>
                                Open
                              </Button>
                            </Link>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => {
                                const next = saved.filter((x) => x.id !== m.id)
                                setSaved(next)
                                try {
                                  localStorage.setItem("edunexus_mindmaps", JSON.stringify(next))
                                } catch {}
                              }}
                            >
                              Delete
                            </Button>
                          </div>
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
            <InlineChat prompt="Ask whatever you want regarding this mindmap" origin="mindmap" />
          </div>
        )}
      </div>
      <AskAIFab onClick={() => setShowChat((s) => !s)} />
    </main>
  )
}
