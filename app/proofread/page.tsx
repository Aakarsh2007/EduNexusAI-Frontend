"use client"

import { useEffect, useState, useRef } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ReadAloudButton } from "@/components/edunexus/read-aloud-button"
import { Home, Languages } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useSearchParams } from "next/navigation"
import InlineChat from "@/components/edunexus/inline-chat"
import { AskAIFab } from "@/components/edunexus/ask-ai-fab" // Ask AI FAB

export default function ProofreadPage() {
  const [done, setDone] = useState(false)
  const [saved, setSaved] = useState<{ id: string; text: string; createdAt: number }[]>([])
  const [historyOpen, setHistoryOpen] = useState(false)
  const [openedText, setOpenedText] = useState<string>("")
  const proofreadRef = useRef<HTMLDivElement>(null)
  const searchParams = useSearchParams()
  const [showChat, setShowChat] = useState(false) // toggle Ask AI inline chat

  useEffect(() => {
    const t = setTimeout(() => setDone(true), 2500)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    try {
      const raw = localStorage.getItem("edunexus_proofreads")
      setSaved(raw ? (JSON.parse(raw) as { id: string; text: string; createdAt: number }[]) : [])
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    const openId = searchParams.get("open")
    if (openId && saved.length > 0) {
      const it = saved.find((s) => String(s.id) === String(openId))
      if (it?.text) {
        setOpenedText(it.text)
        setDone(true)
      }
    }
  }, [searchParams, saved])

  const handleSave = () => {
    const text = proofreadRef.current?.textContent?.trim() || ""
    if (!text) return
    const item: { id: string; text: string; createdAt: number } = { id: `${Date.now()}`, text, createdAt: Date.now() }
    const next = [item, ...saved]
    setSaved(next)
    try {
      localStorage.setItem("edunexus_proofreads", JSON.stringify(next))
    } catch {
      // ignore
    }
  }

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div className="container mx-auto max-w-3xl p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-balance text-2xl font-semibold">Proofread</h1>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={handleSave} aria-label="Save proofread">
              Save
            </Button>
            <ReadAloudButton label="proofread" />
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
            <CardTitle>{done ? "Proofread Suggestions" : "Improving grammar and clarity..."}</CardTitle>
          </CardHeader>
          <CardContent>
            <div ref={proofreadRef} data-proofread-output>
              {!done ? (
                <div className="flex flex-col items-center justify-center gap-4 py-10">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  <p className="text-sm text-muted-foreground">Evaluating readability and style...</p>
                </div>
              ) : openedText ? (
                <pre className="whitespace-pre-wrap text-sm leading-relaxed">{openedText}</pre>
              ) : (
                <ul className="space-y-2 text-pretty">
                  <li>• Simplify long sentences for readability.</li>
                  <li>• Correct minor grammatical errors.</li>
                  <li>• Maintain original tone and meaning.</li>
                </ul>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="mt-3 flex justify-end">
          <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary" aria-label="Open saved proofreads">
                Saved Proofreads
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-background text-foreground border-border">
              <DialogHeader>
                <DialogTitle className="text-pretty">Saved Proofreads</DialogTitle>
              </DialogHeader>
              <div className="max-h-[50vh] overflow-auto pr-2">
                {saved.length === 0 ? (
                  <p className="text-sm opacity-70">No saved proofreads yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {saved.map((it) => (
                      <li key={it.id} className="rounded-md border border-border p-3 bg-card text-foreground">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <div className="text-xs opacity-70 mb-1">{new Date(it.createdAt).toLocaleString()}</div>
                            <p className="text-sm leading-relaxed whitespace-pre-wrap line-clamp-3">{it.text}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Link href={`/proofread?open=${it.id}`}>
                              <Button size="sm" variant="ghost" onClick={() => setHistoryOpen(false)}>
                                Open
                              </Button>
                            </Link>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => {
                                const next = saved.filter((s) => s.id !== it.id)
                                setSaved(next)
                                try {
                                  localStorage.setItem("edunexus_proofreads", JSON.stringify(next))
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
            <InlineChat prompt="Ask whatever you want regarding this proofread" origin="proofread" />
          </div>
        )}
      </div>
      <AskAIFab onClick={() => setShowChat((s) => !s)} />
    </main>
  )
}
