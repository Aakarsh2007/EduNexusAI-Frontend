"use client"

import React from "react"
import Link from "next/link"
import { Home } from "lucide-react"
import { AskAIFab } from "@/components/edunexus/ask-ai-fab"
import { InlineChat } from "@/components/edunexus/inline-chat" // import inline chat
import { ReadAloudButton } from "@/components/edunexus/read-aloud-button"
import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import { useSearchParams } from "next/navigation" // to support ?open=

type NoteItem = { id: string; title: string; content: string; createdAt: number }

function loadNotes(): NoteItem[] {
  if (typeof window === "undefined") return []
  try {
    return JSON.parse(localStorage.getItem("edunexus_notes") || "[]")
  } catch {
    return []
  }
}
function saveNotes(n: NoteItem[]) {
  try {
    localStorage.setItem("edunexus_notes", JSON.stringify(n))
  } catch {}
}

export default function NotesPage() {
  const [title, setTitle] = React.useState("")
  const [content, setContent] = React.useState("")
  const [notes, setNotes] = React.useState<NoteItem[]>([])
  const [showHistory, setShowHistory] = React.useState(false)
  const [showChat, setShowChat] = React.useState(false) // toggle Ask AI inline chat
  const searchParams = useSearchParams() //

  React.useEffect(() => {
    setNotes(loadNotes())
  }, [])

  React.useEffect(() => {
    const openId = searchParams.get("open")
    if (!openId) return
    const all = loadNotes()
    const found = all.find((n) => String(n.id) === String(openId))
    if (found) {
      setTitle(found.title)
      setContent(found.content)
    }
    // optional: reveal editor area (already visible)
  }, [searchParams])

  function addNote() {
    const t = title.trim()
    const c = content.trim()
    if (!t && !c) return
    const newNote: NoteItem = { id: crypto.randomUUID(), title: t, content: c, createdAt: Date.now() }
    const next = [newNote, ...notes].slice(0, 200)
    setNotes(next)
    saveNotes(next)
    setTitle("")
    setContent("")
  }

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <header className="flex items-center justify-between p-4">
        <h1 className="text-lg font-semibold">Notes</h1>
        <div className="flex items-center gap-2 flex-wrap">
          <Button onClick={addNote} className="hover-elevate" aria-label="Save note">
            Save
          </Button>
          <ReadAloudButton label="notes" />
          <Button asChild variant="ghost" size="icon" aria-label="Home" className="hover-elevate">
            <Link href="/popup">
              <Home className="h-5 w-5" />
            </Link>
          </Button>
        </div>
      </header>

      <section className="p-4 grid gap-4 max-w-3xl mx-auto">
        <div className="rounded-lg border bg-card p-4 grid gap-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title"
            className="rounded-md border bg-background px-3 py-2"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your note..."
            rows={5}
            className="rounded-md border bg-background px-3 py-2"
          />
        </div>

        <div className="flex justify-end mt-4">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="hover-elevate"
            onClick={() => setShowHistory(true)}
          >
            Saved Notes
          </Button>
        </div>

        {showHistory && (
          <div className="rounded-lg border bg-card p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium">Notes History</h3>
              <button
                className="p-2 rounded-md hover-elevate"
                aria-label="Close history"
                onClick={() => setShowHistory(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="space-y-2">
              {notes.map((n) => (
                <li key={n.id} className="p-3 rounded-md border bg-background flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{n.title || "Untitled note"}</div>
                    <div className="text-xs opacity-70">{new Date(n.createdAt).toLocaleString()}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setTitle(n.title)
                        setContent(n.content)
                        setShowHistory(false)
                      }}
                    >
                      Open
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => {
                        const next = notes.filter((x) => x.id !== n.id)
                        setNotes(next)
                        saveNotes(next)
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {showChat && <InlineChat prompt="Ask whatever you want regarding this note" origin="notes" />}
      </section>

      <AskAIFab onClick={() => setShowChat((s) => !s)} />
    </main>
  )
}
