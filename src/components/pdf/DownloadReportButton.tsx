"use client"

import { useState, useEffect } from "react"
import { PDFDownloadLink } from "@react-pdf/renderer"
import { Download, Loader2 } from "lucide-react"
import { ResearchReport, type OsintReportData } from "./ResearchReport"
import { StockData, AnalysisResult, TechnicalResult } from "@/lib/api"

interface DownloadReportButtonProps {
  stockData: StockData
  analysis: AnalysisResult
  technicals: TechnicalResult
  osintData?: OsintReportData | null
  fileName: string
}

export function DownloadReportButton({ stockData, analysis, technicals, osintData, fileName }: DownloadReportButtonProps) {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient) return null

  return (
    <PDFDownloadLink
      document={<ResearchReport stockData={stockData} analysis={analysis} technicals={technicals} osintData={osintData} />}
      fileName={fileName}
      className="btn-primary flex items-center gap-2 text-sm"
    >
      {/* @ts-ignore */}
      {({ loading }) =>
        loading ? (
          <>
            <Loader2 size={16} className="animate-spin" /> Generating...
          </>
        ) : (
          <>
            <Download size={16} /> Download Report
          </>
        )
      }
    </PDFDownloadLink>
  )
}
