"use client"

import { Sidebar } from "@/components/edunexus/sidebar"
import { Card } from "@/components/ui/card"
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { Home } from "lucide-react"
import { ReadAloudButton } from "@/components/edunexus/read-aloud-button"

export default function DashboardPage() {
  const [progress, setProgress] = useState(62)
  const [notes, setNotes] = useState<Array<{ id: string; title: string; createdAt: number }>>([])
  const [summaries, setSummaries] = useState<Array<{ id: string; title: string; createdAt: number }>>([])
  const [quizzes, setQuizzes] = useState<Array<{ id: string; title: string; createdAt: number }>>([])
  const [flashcards, setFlashcards] = useState<Array<{ id: string; title: string; createdAt: number }>>([])
  const [mindmaps, setMindmaps] = useState<Array<{ id: string; title: string; createdAt: number }>>([])
  const [proofreads, setProofreads] = useState<Array<{ id: string; title: string; createdAt: number }>>([])
  const [translations, setTranslations] = useState<Array<{ id: string; title: string; createdAt: number }>>([])

  useEffect(() => {
    const id = setInterval(() => {
      setProgress((p) => (p >= 90 ? 62 : p + 1))
    }, 120)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    try {
      const rawNotes = localStorage.getItem("edunexus_notes")
      const rawSummaries = localStorage.getItem("edunexus_summaries")
      const rawQuizzes = localStorage.getItem("edunexus_quizzes")
      const rawFlashcards = localStorage.getItem("edunexus_flashcards")
      const rawMindmaps = localStorage.getItem("edunexus_mindmaps")
      const rawProofreads = localStorage.getItem("edunexus_proofreads")
      const rawTranslations = localStorage.getItem("edunexus_translations")

      if (rawNotes) {
        const parsedNotes = JSON.parse(rawNotes) as Array<{ id: string; title?: string; createdAt?: number }>
        const mappedNotes = parsedNotes.map((n) => ({
          id: String(n.id),
          title: n.title || "Untitled note",
          createdAt: n.createdAt || Date.now(),
        }))
        setNotes(mappedNotes.slice(0, 6))
      }

      const parsedSummaries = JSON.parse(rawSummaries || "[]")
      const parsedQuizzes = JSON.parse(rawQuizzes || "[]")
      const parsedFlashcards = JSON.parse(rawFlashcards || "[]")
      const parsedMindmaps = JSON.parse(rawMindmaps || "[]")
      const parsedProofreads = JSON.parse(rawProofreads || "[]")
      const parsedTranslations = JSON.parse(rawTranslations || "[]")

      setSummaries(Array.isArray(parsedSummaries) ? parsedSummaries.slice(0, 6) : [])
      setQuizzes(Array.isArray(parsedQuizzes) ? parsedQuizzes.slice(0, 6) : [])
      setFlashcards(Array.isArray(parsedFlashcards) ? parsedFlashcards.slice(0, 6) : [])
      setMindmaps(
        Array.isArray(parsedMindmaps)
          ? parsedMindmaps.slice(0, 6).map((m: any) => ({
              id: String(m?.id ?? Date.now()),
              title: m?.title || "Untitled mindmap",
              createdAt: m?.createdAt || Date.now(),
            }))
          : [],
      )
      setProofreads(
        Array.isArray(parsedProofreads)
          ? parsedProofreads.slice(0, 6).map((p: any) => ({
              id: String(p?.id ?? Date.now()),
              title: p?.text ? String(p.text).slice(0, 60) : "Proofread",
              createdAt: p?.createdAt || Date.now(),
            }))
          : [],
      )
      setTranslations(
        Array.isArray(parsedTranslations)
          ? parsedTranslations.slice(0, 6).map((t: any) => ({
              id: String(t?.id ?? Date.now()),
              title: t?.title || (t?.text ? String(t.text).slice(0, 60) : "Translation"),
              createdAt: t?.createdAt || Date.now(),
            }))
          : [],
      )
    } catch {}
  }, [])

  const online = useMemo(() => (typeof navigator !== "undefined" ? navigator.onLine : true), [])

  return (
    <div className="grid grid-cols-1 md:grid-cols-[auto,1fr] min-h-dvh">
      <Sidebar />
      <main className="p-4 md:p-6 flex flex-col gap-6">
        <header className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-pretty">Dashboard</h1>
          <div className="flex items-center gap-2">
            <ReadAloudButton label="dashboard" />
            <Link href="/popup" aria-label="Go Home" className="p-2 rounded-md border bg-card hover-elevate">
              <Home className="h-4 w-4" />
            </Link>
          </div>
        </header>

        {/* Learning Progress */}
        <section>
          <h2 className="text-sm mb-2">Learning Progress</h2>
          <div className="relative glass neon-border rounded-md h-4 overflow-hidden">
            <div
              className="h-full"
              style={{
                width: `${progress}%`,
                background: "linear-gradient(90deg, var(--color-brand), var(--color-neon))",
                boxShadow: "0 0 12px var(--color-neon)",
                transition: "width 200ms linear",
              }}
            />
            <div className="absolute inset-0 progress-scan pointer-events-none" aria-hidden />
          </div>
        </section>

        {/* Saved Notes */}
        <section>
          <h2 className="text-sm mb-2">Saved Notes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {notes.length === 0 ? (
              <Card className="p-4 glass neon-border">
                <p className="text-sm text-muted-foreground">No notes yet</p>
              </Card>
            ) : (
              notes.map((n) => (
                <Card key={n.id} className="p-4 glass neon-border hover-elevate">
                  <h3 className="font-medium">{n.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                  <Link href={`/notes?open=${n.id}`} className="mt-3 inline-block text-sm underline">
                    Open
                  </Link>
                </Card>
              ))
            )}
          </div>
        </section>

        {/* Saved Summaries */}
        <section>
          <h2 className="text-sm mb-2">Saved Summaries</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {summaries.length === 0 ? (
              <Card className="p-4 glass neon-border">
                <p className="text-sm text-muted-foreground">No summaries yet.</p>
              </Card>
            ) : (
              summaries.map((s) => (
                <Card key={s.id} className="p-4 glass neon-border hover-elevate">
                  <h3 className="font-medium">{s.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(s.createdAt).toLocaleString()}</p>
                  <Link href={`/summarize?open=${s.id}`} className="mt-3 inline-block text-sm underline">
                    Open
                  </Link>
                </Card>
              ))
            )}
          </div>
        </section>

        {/* Saved Quizzes */}
        <section>
          <h2 className="text-sm mb-2">Saved Quizzes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quizzes.length === 0 ? (
              <Card className="p-4 glass neon-border">
                <p className="text-sm text-muted-foreground">No quizzes yet.</p>
              </Card>
            ) : (
              quizzes.map((qz) => (
                <Card key={qz.id} className="p-4 glass neon-border hover-elevate">
                  <h3 className="font-medium">{qz.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(qz.createdAt).toLocaleString()}</p>
                  <Link href={`/quiz?open=${qz.id}`} className="mt-3 inline-block text-sm underline">
                    Open
                  </Link>
                </Card>
              ))
            )}
          </div>
        </section>

        {/* Saved Flashcards */}
        <section>
          <h2 className="text-sm mb-2">Saved Flashcards</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {flashcards.length === 0 ? (
              <Card className="p-4 glass neon-border">
                <p className="text-sm text-muted-foreground">No flashcards yet.</p>
              </Card>
            ) : (
              flashcards.map((fc) => (
                <Card key={fc.id} className="p-4 glass neon-border hover-elevate">
                  <h3 className="font-medium">{fc.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(fc.createdAt).toLocaleString()}</p>
                  <Link href={`/flashcards?open=${fc.id}`} className="mt-3 inline-block text-sm underline">
                    Open
                  </Link>
                </Card>
              ))
            )}
          </div>
        </section>

        {/* Saved Mindmaps */}
        <section>
          <h2 className="text-sm mb-2">Saved Mindmaps</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mindmaps.length === 0 ? (
              <Card className="p-4 glass neon-border">
                <p className="text-sm text-muted-foreground">No mindmaps yet.</p>
              </Card>
            ) : (
              mindmaps.map((m) => (
                <Card key={m.id} className="p-4 glass neon-border hover-elevate">
                  <h3 className="font-medium">{m.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(m.createdAt).toLocaleString()}</p>
                  <Link href={`/mindmap?open=${m.id}`} className="mt-3 inline-block text-sm underline">
                    Open
                  </Link>
                </Card>
              ))
            )}
          </div>
        </section>

        {/* Saved Proofreads */}
        <section>
          <h2 className="text-sm mb-2">Saved Proofreads</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {proofreads.length === 0 ? (
              <Card className="p-4 glass neon-border">
                <p className="text-sm text-muted-foreground">No proofreads yet.</p>
              </Card>
            ) : (
              proofreads.map((p) => (
                <Card key={p.id} className="p-4 glass neon-border hover-elevate">
                  <h3 className="font-medium">{p.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(p.createdAt).toLocaleString()}</p>
                  <Link href={`/proofread?open=${p.id}`} className="mt-3 inline-block text-sm underline">
                    Open
                  </Link>
                </Card>
              ))
            )}
          </div>
        </section>

        {/* Saved Translations */}
        <section>
          <h2 className="text-sm mb-2">Saved Translations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {translations.length === 0 ? (
              <Card className="p-4 glass neon-border">
                <p className="text-sm text-muted-foreground">No translations yet.</p>
              </Card>
            ) : (
              translations.map((t) => (
                <Card key={t.id} className="p-4 glass neon-border hover-elevate">
                  <h3 className="font-medium">{t.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(t.createdAt).toLocaleString()}</p>
                  <Link href={`/translate?open=${t.id}`} className="mt-3 inline-block text-sm underline">
                    Open
                  </Link>
                </Card>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
