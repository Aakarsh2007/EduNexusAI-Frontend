"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ReadAloudButton } from "@/components/edunexus/read-aloud-button"
import { AskAIFab } from "@/components/edunexus/ask-ai-fab"
import { InlineChat } from "@/components/edunexus/inline-chat"
import { Home } from "lucide-react"

export default function ReadPage() {
  const [ready, setReady] = useState(false)
  const [showChat, setShowChat] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1800)
    return () => clearTimeout(t)
  }, [])

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <div className="container mx-auto max-w-3xl p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-balance text-2xl font-semibold">Read Aloud</h1>
          <div className="flex items-center gap-2">
            <ReadAloudButton label="page" />
            <Button asChild variant="ghost" size="icon" aria-label="Home">
              <Link href="/popup">
                <Home className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        <Card className="mt-4 bg-card text-card-foreground border-border">
          <CardHeader>
            <CardTitle>{ready ? "Ready to Read" : "Preparing high-quality voice..."}</CardTitle>
          </CardHeader>
          <CardContent>
            {!ready ? (
              <div className="flex flex-col items-center justify-center gap-4 py-10">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <p className="text-sm text-muted-foreground">Optimizing text for speech synthesis…</p>
              </div>
            ) : (
              <p className="text-pretty text-sm text-muted-foreground">
                Press the Read Aloud button in the top-right to listen to the content on this page.
              </p>
            )}
          </CardContent>
        </Card>

        {showChat && <InlineChat prompt="Ask whatever you want regarding this reading" origin="read" />}
      </div>
      <AskAIFab onClick={() => setShowChat((s) => !s)} />
    </main>
  )
}
