"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  Search, LayoutDashboard, Globe, Coins, Landmark,
  Bot, Network, LineChart, Briefcase, Star, BookOpen,
  FileCode2, X
} from "lucide-react"
import { API_BASE } from "@/lib/utils"

const COMMANDS = [
  { label: "Quant Overview (Analyze Ticker)", href: "/dashboard", group: "Workspace", icon: LayoutDashboard },
  { label: "Global Markets & Provider Health", href: "/dashboard/markets", group: "Workspace", icon: Globe },
  { label: "Commodities Desk (Gold, Oil, Agri)", href: "/dashboard/commodities", group: "Workspace", icon: Coins },
  { label: "Fixed Income, FX & Macro", href: "/dashboard/macro", group: "Workspace", icon: Landmark },
  { label: "Local AI Copilot (Ollama)", href: "/dashboard/copilot", group: "Intelligence", icon: Bot },
  { label: "Financial OSINT & Ownership Graph", href: "/dashboard/osint", group: "Intelligence", icon: Network },
  { label: "Quant Lab (Options, Backtest, Drawdowns)", href: "/dashboard/quant-lab", group: "Quant Tools", icon: LineChart },
  { label: "Portfolio Lab", href: "/dashboard/portfolio", group: "Quant Tools", icon: Briefcase },
  { label: "Watchlist", href: "/dashboard/watchlist", group: "Quant Tools", icon: Star },
  { label: "Stitch UI Prototypes (All 18 Screens)", href: "/dashboard/prototypes", group: "Design System", icon: FileCode2 },
  { label: "QuantVista Academy", href: "/academy", group: "Quant Tools", icon: BookOpen },
  { label: "Export AAPL Reproducible Notebook (.ipynb)", href: `${API_BASE}/api/reports/notebook/AAPL`, group: "Research Bundles", icon: FileCode2, external: true },
  { label: "Export RELIANCE.NS Reproducible Notebook (.ipynb)", href: `${API_BASE}/api/reports/notebook/RELIANCE.NS`, group: "Research Bundles", icon: FileCode2, external: true },
]

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

export default function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState("")
  const router = useRouter()

  useEffect(() => {
    if (!open) setQuery("")
  }, [open])

  if (!open) return null

  const filtered = COMMANDS.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase()) ||
    c.group.toLowerCase().includes(query.toLowerCase())
  )

  function handleSelect(cmd: typeof COMMANDS[number]) {
    onClose()
    if (cmd.external) {
      window.open(cmd.href, "_blank")
    } else {
      router.push(cmd.href)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4"
      style={{ background: "rgba(23, 32, 51, 0.45)" }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-[6px] border overflow-hidden shadow-lg"
        style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 border-b" style={{ borderColor: "var(--border)" }}>
          <Search size={15} style={{ color: "var(--text-secondary)" }} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to workspace, tool, or export reproducible notebook..."
            className="flex-1 bg-transparent outline-none text-[13px]"
            style={{ color: "var(--text-primary)" }}
          />
          <button onClick={onClose} aria-label="Close command palette" className="p-1 rounded-[4px] hover:opacity-80">
            <X size={15} style={{ color: "var(--text-secondary)" }} />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5">
          {filtered.map((cmd) => (
            <button
              key={cmd.label}
              onClick={() => handleSelect(cmd)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[4px] text-left text-[12.5px] transition-colors"
              style={{ color: "var(--text-primary)" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-secondary)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <cmd.icon size={14} style={{ color: "var(--color-primary)" }} />
              <span className="flex-1 truncate">{cmd.label}</span>
              <span className="text-[10.5px] font-mono px-1.5 py-0.5 rounded-[3px]"
                style={{ background: "var(--bg-secondary)", color: "var(--text-secondary)" }}>
                {cmd.group}
              </span>
            </button>
          ))}
          {filtered.length === 0 && (
            <p className="text-[12.5px] p-4 text-center" style={{ color: "var(--text-secondary)" }}>
              No matching commands found.
            </p>
          )}
        </div>

        <div className="flex items-center justify-between px-3.5 py-2 border-t text-[11px] font-mono"
          style={{ borderColor: "var(--border)", background: "var(--bg-primary)", color: "var(--text-secondary)" }}>
          <span>Zero rate limits · 100% open source</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  )
}
