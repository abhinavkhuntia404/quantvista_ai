"use client"

import { ShieldCheck } from "lucide-react"

interface ProvenanceBadgeProps {
  source: string
  mode: string
  timestampUtc?: string
}

export default function ProvenanceBadge({ source, mode, timestampUtc }: ProvenanceBadgeProps) {
  const stamp = timestampUtc ? timestampUtc.slice(0, 16).replace("T", " ") + " UTC" : "On-demand"
  return (
    <span
      title={`Source: ${source} | Mode: ${mode} | Updated: ${stamp}`}
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] border text-[10.5px] font-mono"
      style={{
        background: "var(--bg-secondary)",
        borderColor: "var(--border)",
        color: "var(--text-secondary)",
      }}
    >
      <ShieldCheck size={11} style={{ color: "var(--color-primary)" }} />
      <span>{source}</span>
      <span>·</span>
      <span>{mode}</span>
    </span>
  )
}
