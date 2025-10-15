"use client"
import Link from "next/link"
import { Home } from "lucide-react"
import { AskAIFab } from "@/components/edunexus/ask-ai-fab"
import { ReadAloudButton } from "@/components/edunexus/read-aloud-button"

export default function CollaborationPage() {
  return (
    <main className="min-h-dvh bg-background text-foreground">
      <header className="flex items-center justify-between p-4">
        <h1 className="text-lg font-semibold">Collaboration</h1>
        <Link href="/popup" aria-label="Go Home" className="p-2 rounded-md border bg-card hover-elevate">
          <Home className="h-5 w-5" />
        </Link>
      </header>

      <section className="p-4 grid gap-4 max-w-2xl mx-auto">
        <ReadAloudButton />
        <div className="rounded-lg border bg-card p-6">
          <p className="text-sm opacity-80">Setting up collaboration tools...</p>
        </div>
      </section>

      <AskAIFab />
    </main>
  )
}
