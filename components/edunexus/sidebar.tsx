"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, NotebookText, PanelsTopLeft, PenLine, Settings, GitBranch } from "lucide-react"
import { cn } from "@/lib/utils"

const items = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/notes", label: "Notes", icon: NotebookText },
  { href: "/flashcards", label: "Flashcards", icon: PanelsTopLeft },
  { href: "/quiz", label: "Quiz", icon: PenLine },
  { href: "/mindmap", label: "Mindmap", icon: GitBranch },
  { href: "/settings", label: "Settings", icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="glass neon-border h-dvh w-16 md:w-56 p-3 flex flex-col gap-2">
      <div className="text-sm font-semibold px-2 hidden md:block">EduNexus</div>
      <nav className="flex flex-col gap-1" aria-label="Primary">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2 rounded-md px-2 py-2 focus-ring-neon",
                "hover:shadow-[0_0_16px]", // simplify hover box-shadow to avoid var() parsing issues
                active ? "glass neon-border" : "hover:glass",
              )}
            >
              <Icon className="h-5 w-5" aria-hidden />
              <span className="hidden md:inline text-sm">{label}</span>
              <span className="sr-only">{label}</span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
