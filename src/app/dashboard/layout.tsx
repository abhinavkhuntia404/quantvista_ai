"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ThemeToggle } from "@/components/ThemeToggle"
import CommandPalette from "@/components/CommandPalette"
import {
  BarChart3, LayoutDashboard, Briefcase, Star, BookOpen,
  ChevronLeft, ChevronRight, Menu, X, Search, Globe,
  TrendingUp, Coins, Landmark, LineChart, Shield,
  Bot, Network, Newspaper, Settings, Database
} from "lucide-react"

const navSections = [
  {
    label: "WORKSPACE",
    items: [
      { href: "/dashboard", icon: LayoutDashboard, label: "Quant Overview" },
      { href: "/dashboard/markets", icon: Globe, label: "Global Markets" },
      { href: "/dashboard/commodities", icon: Coins, label: "Commodities" },
      { href: "/dashboard/macro", icon: Landmark, label: "Fixed Income & Macro" },
    ],
  },
  {
    label: "INTELLIGENCE",
    items: [
      { href: "/dashboard/copilot", icon: Bot, label: "AI Copilot" },
      { href: "/dashboard/osint", icon: Network, label: "Financial OSINT" },
    ],
  },
  {
    label: "QUANTITATIVE TOOLS",
    items: [
      { href: "/dashboard/quant-lab", icon: LineChart, label: "Quant Lab" },
      { href: "/dashboard/portfolio", icon: Briefcase, label: "Portfolio Lab" },
      { href: "/dashboard/watchlist", icon: Star, label: "Watchlist" },
      { href: "/dashboard/prototypes", icon: Database, label: "UI Prototypes (18)" },
      { href: "/academy", icon: BookOpen, label: "Academy" },
      { href: "/legal", icon: Settings, label: "Docs & License" },
    ],
  },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setPaletteOpen((prev) => !prev)
      } else if (e.key === "Escape") {
        setPaletteOpen(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const pageTitle =
    pathname === "/dashboard/markets"
      ? "Global Markets"
      : pathname === "/dashboard/commodities"
      ? "Commodities"
      : pathname === "/dashboard/macro"
      ? "Fixed Income & Macro"
      : pathname === "/dashboard/copilot"
      ? "AI Copilot"
      : pathname === "/dashboard/osint"
      ? "Financial OSINT"
      : pathname === "/dashboard/quant-lab"
      ? "Quant Lab"
      : pathname === "/dashboard/portfolio"
      ? "Portfolio Lab"
      : pathname === "/dashboard/watchlist"
      ? "Watchlist"
      : pathname === "/dashboard/prototypes"
      ? "Stitch UI Prototypes"
      : pathname === "/academy"
      ? "Academy"
      : "Quant Overview"

  const utcStamp = new Date().toISOString().slice(11, 16)

  return (
    <div className="flex min-h-screen" style={{ background: "var(--bg-primary)" }}>
      {/* Mobile menu button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        aria-label="Toggle navigation menu"
        className="md:hidden fixed top-2.5 left-3 z-50 p-1.5 rounded-[4px]"
        style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
      >
        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`sidebar fixed md:sticky top-0 h-screen z-40 transition-all duration-150 flex flex-col shrink-0
          ${collapsed ? "w-[64px]" : "w-[240px]"}
          ${mobileOpen ? "left-0" : "-left-[260px] md:left-0"}
        `}
      >
        {/* Brand */}
        <div
          className={`flex items-center gap-2.5 h-[52px] px-3.5 border-b ${collapsed ? "justify-center" : ""}`}
          style={{ borderColor: "var(--border)" }}
        >
          <div
            className="w-7 h-7 rounded-[4px] flex items-center justify-center shrink-0"
            style={{ background: "var(--color-primary)" }}
          >
            <BarChart3 size={15} color="#ffffff" />
          </div>
          {!collapsed && (
            <div className="overflow-hidden leading-tight">
              <span className="font-semibold text-[13px] block" style={{ color: "var(--text-primary)" }}>
                QuantVista AI
              </span>
              <span className="text-[11px] font-mono" style={{ color: "var(--text-secondary)" }}>
                OSS Workstation · v5.0
              </span>
            </div>
          )}
        </div>

        {/* Navigation Sections */}
        <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
          {navSections.map((section) => (
            <div key={section.label}>
              {!collapsed && <div className="sidebar-section-label">{section.label}</div>}
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const baseHref = item.href.split("?")[0]
                  const isActive = !item.href.includes("?") && pathname === baseHref
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? item.label : undefined}
                      className={`sidebar-link ${isActive ? "active" : ""} ${collapsed ? "justify-center px-2" : ""}`}
                    >
                      <item.icon size={15} className="shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer Controls */}
        <div className="p-2 border-t hidden md:block" style={{ borderColor: "var(--border)" }}>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`sidebar-link w-full ${collapsed ? "justify-center" : ""}`}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            {!collapsed && <span>Collapse</span>}
          </button>

          <div className={`flex items-center ${collapsed ? "justify-center flex-col gap-2" : "justify-between px-2.5"} pt-2 mt-1`}>
            <ThemeToggle />
            {!collapsed && (
              <span className="text-[11px] font-mono" style={{ color: "var(--text-secondary)" }}>
                Apache-2.0
              </span>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-black/30 md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Fixed 52px Top Utility Bar (Stitch Spec) */}
        <header
          className="sticky top-0 z-20 h-[52px] px-4 md:px-5 flex items-center justify-between gap-4 border-b"
          style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-2 text-[12.5px] pl-9 md:pl-0">
            <span style={{ color: "var(--text-secondary)" }}>Workspace</span>
            <span style={{ color: "var(--outline)" }}>/</span>
            <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{pageTitle}</span>
          </div>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="hidden lg:flex items-center gap-2 px-2.5 py-1.5 rounded-[4px] border text-[12px] w-72 text-left cursor-pointer"
            style={{ background: "var(--bg-primary)", borderColor: "var(--border)", color: "var(--text-secondary)" }}
          >
            <Search size={13} />
            <span className="flex-1 truncate">Search symbol, entity, or command...</span>
            <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded-[3px] border"
              style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
              ⌘K
            </kbd>
          </button>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono px-2 py-1 rounded-[4px] border"
              style={{ background: "var(--positive-bg)", borderColor: "transparent", color: "var(--positive-ink)" }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--accent-green)" }} />
              <span>FEED · {utcStamp} UTC</span>
            </div>
            <Link
              href="/api/auth/signin"
              className="btn-secondary text-[11.5px] py-1 px-2.5"
            >
              Sign in
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 min-w-0 overflow-y-auto">
          {children}
        </main>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  )
}
