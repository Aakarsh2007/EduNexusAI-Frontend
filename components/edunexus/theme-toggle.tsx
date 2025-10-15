"use client"

import { useTheme } from "./theme-context"
import { Button } from "@/components/ui/button"
import { Sun, Moon, ScanLine } from "lucide-react"
import { cn } from "@/lib/utils"

export function ThemeToggle({ className }: { className?: string }) {
  const { mode, setMode } = useTheme()
  return (
    <div
      className={cn("inline-flex items-center gap-1 rounded-md p-1 glass neon-border", className)}
      role="group"
      aria-label="Theme mode"
    >
      <Button
        variant={mode === "light" ? "default" : "ghost"}
        size="sm"
        className="h-8 px-2"
        aria-pressed={mode === "light"}
        onClick={() => setMode("light")}
      >
        <Sun className="h-4 w-4" aria-hidden />
        <span className="sr-only">Light</span>
      </Button>
      <Button
        variant={mode === "dark" ? "default" : "ghost"}
        size="sm"
        className="h-8 px-2"
        aria-pressed={mode === "dark"}
        onClick={() => setMode("dark")}
      >
        <Moon className="h-4 w-4" aria-hidden />
        <span className="sr-only">Dark</span>
      </Button>
      <Button
        variant={mode === "auto" ? "default" : "ghost"}
        size="sm"
        className="h-8 px-2"
        aria-pressed={mode === "auto"}
        onClick={() => setMode("auto")}
      >
        <ScanLine className="h-4 w-4" aria-hidden />
        <span className="sr-only">Auto</span>
      </Button>
    </div>
  )
}
