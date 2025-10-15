"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

type ProofreadItem = {
  id: string
  text: string
  createdAt: number
}

const STORAGE_KEY = "edunexus_proofreads"

function loadProofreads(): ProofreadItem[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as ProofreadItem[]) : []
  } catch {
    return []
  }
}

function saveProofreads(items: ProofreadItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {}
}

function getCurrentProofreadText(): string {
  // Try multiple selectors to be resilient to layout differences
  const candidates: (Element | null)[] = [
    document.querySelector("[data-proofread-output]"),
    document.getElementById("proofread-output"),
    document.querySelector('[aria-label="Proofread Output"]'),
    document.querySelector('[role="region"][aria-label="Proofread"]'),
  ]
  for (const el of candidates) {
    if (el && el.textContent && el.textContent.trim().length > 0) {
      return el.textContent.trim()
    }
  }
  // Fallback: try the largest text block inside main
  const main = document.querySelector("main")
  if (!main) return ""
  let best = ""
  main.querySelectorAll("p, div").forEach((node) => {
    const t = node.textContent?.trim() || ""
    if (t.length > best.length) best = t
  })
  return best
}

export function SaveProofreadUI() {
  const [items, setItems] = React.useState<ProofreadItem[]>([])
  const [open, setOpen] = React.useState(false)
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    setItems(loadProofreads())
  }, [])

  const onSave = React.useCallback(() => {
    const text = getCurrentProofreadText()
    if (!text) return
    setSaving(true)
    const next: ProofreadItem[] = [
      {
        id: `${Date.now()}`,
        text,
        createdAt: Date.now(),
      },
      ...loadProofreads(),
    ]
    saveProofreads(next)
    setItems(next)
    setSaving(false)
  }, [])

  return (
    <>
      {/* Top-right Save button: positioned to the left of the Read Aloud button */}
      <div className="fixed top-4 right-24 z-40">
        <Button
          variant="secondary"
          onClick={onSave}
          aria-label="Save proofread"
          disabled={saving}
          className="transition-transform hover:translate-y-[-1px]"
        >
          {saving ? "Saving..." : "Save"}
        </Button>
      </div>

      {/* Bottom-right Saved Proofreads history */}
      <div className="fixed bottom-4 right-4 z-40">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              variant="outline"
              className="transition-transform hover:translate-y-[-1px] bg-transparent"
              aria-label="Open saved proofreads"
            >
              Saved proofreads
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-background text-foreground border-border">
            <DialogHeader>
              <DialogTitle className="text-pretty">Saved proofreads</DialogTitle>
            </DialogHeader>
            <div className="max-h-[50vh] overflow-auto pr-2">
              {items.length === 0 ? (
                <p className="text-sm opacity-70">No saved proofreads yet.</p>
              ) : (
                <ul className="space-y-3">
                  {items.map((it) => (
                    <li key={it.id} className="rounded-md border border-border p-3 bg-card text-foreground">
                      <div className="text-xs opacity-70 mb-1">{new Date(it.createdAt).toLocaleString()}</div>
                      <p className="text-sm leading-relaxed line-clamp-6 whitespace-pre-wrap">{it.text}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  )
}

export default SaveProofreadUI
