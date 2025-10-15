"use client"

import { Sidebar } from "@/components/edunexus/sidebar"
import { useTheme } from "@/components/edunexus/theme-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Check, Copy } from "lucide-react"
import { useState } from "react"
import { ReadAloudButton } from "@/components/edunexus/read-aloud-button"

export default function SettingsPage() {
  const {
    mode,
    setMode,
    fontScale,
    setFontScale,
    dyslexia,
    setDyslexia,
    highContrast,
    setHighContrast,
    ttsVoice,
    setTtsVoice,
    language,
    setLanguage,
  } = useTheme()

  const [copied, setCopied] = useState(false)
  const shareLink = "https://edunexus.app/share/demo-1234"

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {}
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-[auto,1fr] min-h-dvh">
      <Sidebar />
      <main className="p-4 md:p-6 flex flex-col gap-6">
        {/* Top-right actions: Read Aloud + Home */}
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Settings</h1>
          <div className="flex items-center gap-2">
            <ReadAloudButton label="settings" />
            <Button asChild variant="ghost" size="icon" aria-label="Home" className="hover-elevate">
              <a href="/popup">
                {/* Home button for settings */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 10.5L12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-10.5z"
                  />
                </svg>
              </a>
            </Button>
          </div>
        </div>

        {/* Theme Control */}
        <Card className="p-4 glass neon-border">
          <h2 className="font-medium mb-3">Theme</h2>
          <div className="inline-flex items-center gap-2">
            <Button
              variant={mode === "light" ? "default" : "secondary"}
              onClick={() => setMode("light")}
              aria-pressed={mode === "light"}
            >
              Light
            </Button>
            <Button
              variant={mode === "dark" ? "default" : "secondary"}
              onClick={() => setMode("dark")}
              aria-pressed={mode === "dark"}
            >
              Dark
            </Button>
            <Button
              variant={mode === "auto" ? "default" : "secondary"}
              onClick={() => setMode("auto")}
              aria-pressed={mode === "auto"}
            >
              Auto
            </Button>
          </div>
        </Card>

        {/* Accessibility */}
        <Card className="p-4 glass neon-border">
          <h2 className="font-medium mb-4">Accessibility</h2>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="font-scale">Font Size</Label>
              <div className="flex items-center gap-3 mt-2">
                <Slider
                  id="font-scale"
                  min={0.85}
                  max={1.35}
                  step={0.05}
                  value={[fontScale]}
                  onValueChange={(v) => setFontScale(v[0])}
                  aria-label="Font size scale"
                  className="w-full"
                />
                <span className="text-sm tabular-nums w-12">{Math.round(fontScale * 100)}%</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="dyslexia">Dyslexia Mode</Label>
                <p className="text-xs text-muted-foreground">Improves readability with spacing adjustments.</p>
              </div>
              <Switch
                id="dyslexia"
                checked={dyslexia}
                onCheckedChange={setDyslexia}
                aria-label="Toggle dyslexia mode"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="high-contrast">High Contrast</Label>
                <p className="text-xs text-muted-foreground">Enhances contrast for better visibility.</p>
              </div>
              <Switch
                id="high-contrast"
                checked={highContrast}
                onCheckedChange={setHighContrast}
                aria-label="Toggle high contrast"
              />
            </div>
          </div>
        </Card>

        {/* Voice & Language */}
        <Card className="p-4 glass neon-border">
          <h2 className="font-medium mb-4">Voice & Language</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Text-to-Speech Voice</Label>
              <Select value={ttsVoice} onValueChange={setTtsVoice}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select a voice" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Default">Default</SelectItem>
                  <SelectItem value="Friendly">Friendly</SelectItem>
                  <SelectItem value="Clear">Clear</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Translation Language</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="English">English</SelectItem>
                  <SelectItem value="Spanish">Spanish</SelectItem>
                  <SelectItem value="French">French</SelectItem>
                  <SelectItem value="German">German</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Data & Sync */}
        <Card className="p-4 glass neon-border">
          <h2 className="font-medium mb-3">Data & Sync</h2>
          <div className="flex items-center gap-3">
            <Button onClick={copy} className="inline-flex items-center gap-2">
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied!" : "Copy Share Link"}
            </Button>
            <div className="text-sm text-muted-foreground" aria-live="polite">
              Status:{" "}
              <span className="font-medium">
                Offline Sync {typeof navigator !== "undefined" && navigator.onLine ? "Enabled" : "Pending"}
              </span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Uses browser storage for collaborative drafts and offline editing.
          </p>
        </Card>
      </main>
    </div>
  )
}
