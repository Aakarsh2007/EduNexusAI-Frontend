"use client"

import Link from "next/link"
import { MessageSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Props = {
  href?: string
  className?: string
  onClick?: () => void
}

export function AskAIFab({ href = "/chat", className, onClick }: Props) {
  return (
    <div className={cn("fixed bottom-4 right-4 z-40", className)}>
      {onClick ? (
        <Button
          className="shadow-lg bg-primary text-primary-foreground hover:bg-primary/90"
          aria-label="Ask AI"
          onClick={onClick}
        >
          <MessageSquare className="mr-2 h-4 w-4" />
          Ask AI
        </Button>
      ) : (
        <Button
          asChild
          className="shadow-lg bg-primary text-primary-foreground hover:bg-primary/90"
          aria-label="Ask AI"
        >
          <Link href={href}>
            <MessageSquare className="mr-2 h-4 w-4" />
            Ask AI
          </Link>
        </Button>
      )}
    </div>
  )
}
