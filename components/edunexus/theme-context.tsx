"use client"

import type React from "react"
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"

type ThemeMode = "light" | "dark" | "auto"

type ThemeState = {
  mode: ThemeMode
  setMode: (m: ThemeMode) => void
  fontScale: number
  setFontScale: (v: number) => void
  dyslexia: boolean
  setDyslexia: (v: boolean) => void
  highContrast: boolean
  setHighContrast: (v: boolean) => void
  ttsVoice: string
  setTtsVoice: (v: string) => void
  language: string
  setLanguage: (v: string) => void
}

const ThemeContext = createContext<ThemeState | null>(null)

const STORAGE_KEY = "edunexus-theme"
const defaultState = {
  mode: "auto" as ThemeMode,
  fontScale: 1,
  dyslexia: false,
  highContrast: false,
  ttsVoice: "Default",
  language: "English",
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(defaultState.mode)
  const [fontScale, setFontScale] = useState<number>(defaultState.fontScale)
  const [dyslexia, setDyslexia] = useState<boolean>(defaultState.dyslexia)
  const [highContrast, setHighContrast] = useState<boolean>(defaultState.highContrast)
  const [ttsVoice, setTtsVoice] = useState<string>(defaultState.ttsVoice)
  const [language, setLanguage] = useState<string>(defaultState.language)
  const [mounted, setMounted] = useState(false)

  // Load from storage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed.mode) setMode(parsed.mode)
        if (typeof parsed.fontScale === "number") setFontScale(parsed.fontScale)
        if (typeof parsed.dyslexia === "boolean") setDyslexia(parsed.dyslexia)
        if (typeof parsed.highContrast === "boolean") setHighContrast(parsed.highContrast)
        if (parsed.ttsVoice) setTtsVoice(parsed.ttsVoice)
        if (parsed.language) setLanguage(parsed.language)
      }
    } catch {}
    setMounted(true)
  }, [])

  // Persist to storage
  useEffect(() => {
    if (!mounted) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ mode, fontScale, dyslexia, highContrast, ttsVoice, language }))
  }, [mode, fontScale, dyslexia, highContrast, ttsVoice, language, mounted])

  // Apply visual side-effects
  const applyTheme = useCallback(() => {
    const root = document.documentElement
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches
    const isDark = mode === "dark" || (mode === "auto" && prefersDark)

    root.classList.toggle("dark", isDark) // toggles tokens
    document.body.classList.toggle("dyslexia", dyslexia)
    document.body.classList.toggle("high-contrast", highContrast)
    root.style.setProperty("--font-scale", String(fontScale))
  }, [mode, fontScale, dyslexia, highContrast])

  useEffect(() => {
    if (!mounted) return
    applyTheme()
  }, [applyTheme, mounted])

  // React to system changes in auto mode
  useEffect(() => {
    if (mode !== "auto") return
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const handler = () => applyTheme()
    mq.addEventListener?.("change", handler)
    return () => mq.removeEventListener?.("change", handler)
  }, [mode, applyTheme])

  const value = useMemo<ThemeState>(
    () => ({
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
    }),
    [mode, fontScale, dyslexia, highContrast, ttsVoice, language],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider")
  return ctx
}
