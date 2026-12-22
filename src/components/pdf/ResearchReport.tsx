import React from 'react'
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import { StockData, AnalysisResult, TechnicalResult } from '@/lib/api'

const styles = StyleSheet.create({
  page: { padding: 36, fontFamily: 'Helvetica', backgroundColor: '#ffffff', color: '#172033' },
  header: { marginBottom: 20, borderBottom: '2pt solid #315ead', paddingBottom: 10 },
  brand: { fontSize: 9, color: '#315ead', fontWeight: 'bold', letterSpacing: 1, marginBottom: 4 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#172033' },
  subtitle: { fontSize: 12, color: '#667085', marginTop: 3 },
  meta: { fontSize: 9, color: '#667085', marginTop: 8 },
  section: { marginBottom: 14 },
  sectionTitle: { fontSize: 12, fontWeight: 'bold', color: '#315ead', marginBottom: 6, borderBottom: '1pt solid #e5e9f0', paddingBottom: 3 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3, borderBottom: '0.5pt solid #f1f3f7' },
  label: { fontSize: 9.5, color: '#667085' },
  value: { fontSize: 9.5, fontWeight: 'bold', color: '#172033' },
  metricBox: { backgroundColor: '#f7f8fa', border: '0.5pt solid #e5e9f0', padding: 8, borderRadius: 3, width: '32%' },
  flexRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  findingBox: { backgroundColor: '#ecfdf3', border: '0.5pt solid #bbf7d0', padding: 6, borderRadius: 3, marginBottom: 4 },
  findingText: { fontSize: 8.5, color: '#003916' },
  warnBox: { backgroundColor: '#fffbeb', border: '0.5pt solid #fde68a', padding: 6, borderRadius: 3, marginBottom: 4 },
  warnText: { fontSize: 8.5, color: '#4d2700' },
  disclaimer: { position: 'absolute', bottom: 24, left: 36, right: 36, fontSize: 7.5, color: '#667085', textAlign: 'center', borderTop: '0.5pt solid #e5e9f0', paddingTop: 6 },
})

export interface OsintReportData {
  found?: boolean
  source?: string
  retrieved_at?: string
  entity?: {
    lei?: string
    name?: string
    jurisdiction?: string
    status?: string
    registration_authority?: string
    registration_number?: string
    registration_status?: string
    hq_city?: string
    hq_country?: string
    last_update?: string
  }
  findings?: Array<{ status: string; tone: string; source: string; date: string; text: string }>
}

interface ResearchReportProps {
  stockData: StockData
  analysis: AnalysisResult
  technicals: TechnicalResult
  osintData?: OsintReportData | null
}

export const ResearchReport = ({ stockData, analysis, technicals, osintData }: ResearchReportProps) => {
  const ccy = stockData.info.currency || 'USD'
  const price = stockData.info.current_price ?? analysis.current_price ?? 0
  const fpr = analysis.future_price_range

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.brand}>QUANTVISTA AI v5.0 · APACHE-2.0 OPEN SOURCE</Text>
          <Text style={styles.title}>Detailed Quantitative &amp; OSINT Research Report</Text>
          <Text style={styles.subtitle}>{stockData.info.name} ({stockData.info.ticker}) · {ccy}</Text>
          <Text style={styles.meta}>
            Generated: {new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC · Market Data: Yahoo Finance (delayed/EOD)
          </Text>
        </View>

        {/* EXECUTIVE SUMMARY */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Executive Summary</Text>
          <View style={styles.flexRow}>
            <View style={styles.metricBox}>
              <Text style={styles.label}>Current Price ({ccy})</Text>
              <Text style={{ ...styles.value, fontSize: 14, marginTop: 3, color: '#315ead' }}>{price.toFixed(2)}</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.label}>Technical Sentiment</Text>
              <Text style={{ ...styles.value, fontSize: 13, marginTop: 3 }}>{technicals.summary.overall}</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.label}>Risk Score</Text>
              <Text style={{ ...styles.value, fontSize: 13, marginTop: 3 }}>
                {analysis.risk_score?.total_score?.toFixed(0) ?? 'N/A'}/100 ({analysis.risk_score?.category ?? 'N/A'})
              </Text>
            </View>
          </View>
        </View>

        {/* FUNDAMENTALS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Fundamental Profile</Text>
          <View style={styles.row}><Text style={styles.label}>Sector / Industry</Text><Text style={styles.value}>{stockData.info.sector || 'N/A'} / {stockData.info.industry || 'N/A'}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Trailing P/E Ratio</Text><Text style={styles.value}>{stockData.info.pe_ratio?.toFixed(2) ?? 'N/A'}</Text></View>
          <View style={styles.row}><Text style={styles.label}>PEG Ratio</Text><Text style={styles.value}>{stockData.info.peg_ratio?.toFixed(2) ?? 'N/A'}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Return on Equity (ROE)</Text><Text style={styles.value}>{stockData.info.return_on_equity ? (stockData.info.return_on_equity * 100).toFixed(2) + '%' : 'N/A'}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Profit Margin</Text><Text style={styles.value}>{stockData.info.profit_margin ? (stockData.info.profit_margin * 100).toFixed(2) + '%' : 'N/A'}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Debt to Equity</Text><Text style={styles.value}>{stockData.info.debt_to_equity?.toFixed(2) ?? 'N/A'}</Text></View>
        </View>

        {/* TECHNICALS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Technical Indicators</Text>
          <View style={styles.row}><Text style={styles.label}>RSI (14)</Text><Text style={styles.value}>{technicals.indicators.RSI.toFixed(2)}</Text></View>
          <View style={styles.row}><Text style={styles.label}>MACD</Text><Text style={styles.value}>{technicals.indicators.MACD.toFixed(3)}</Text></View>
          <View style={styles.row}><Text style={styles.label}>SMA (50)</Text><Text style={styles.value}>{technicals.indicators.SMA_50.toFixed(2)} {ccy}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Bullish / Bearish Signals</Text><Text style={styles.value}>{technicals.summary.bullish_signals} / {technicals.summary.bearish_signals}</Text></View>
        </View>

        {/* QUANT & RISK */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Quantitative Forecast &amp; Risk Metrics</Text>
          {fpr && (
            <View style={styles.row}>
              <Text style={styles.label}>Monte Carlo (5th / Median / 95th)</Text>
              <Text style={styles.value}>{fpr.percentile_5?.toFixed(2)} / {fpr.median_price?.toFixed(2)} / {fpr.percentile_95?.toFixed(2)} {ccy}</Text>
            </View>
          )}
          <View style={styles.row}><Text style={styles.label}>Sharpe Ratio</Text><Text style={styles.value}>{analysis.expected_return?.sharpe_ratio?.toFixed(3) ?? 'N/A'}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Historical VaR (95%)</Text><Text style={styles.value}>{analysis.var?.historical_var_pct != null ? (analysis.var.historical_var_pct * 100).toFixed(2) + '%' : 'N/A'}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Max Drawdown</Text><Text style={styles.value}>{analysis.expected_return?.max_drawdown != null ? (analysis.expected_return.max_drawdown * 100).toFixed(2) + '%' : 'N/A'}</Text></View>
        </View>

        {/* FINANCIAL OSINT & LEGAL ENTITY VERIFICATION (GLEIF) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>5. Financial OSINT &amp; Public-Record Verification (GLEIF)</Text>
          {osintData?.found && osintData.entity ? (
            <>
              <View style={styles.row}><Text style={styles.label}>Verified Legal Name</Text><Text style={styles.value}>{osintData.entity.name}</Text></View>
              <View style={styles.row}><Text style={styles.label}>LEI Identifier</Text><Text style={styles.value}>{osintData.entity.lei}</Text></View>
              <View style={styles.row}><Text style={styles.label}>Entity / Reg. Status</Text><Text style={styles.value}>{osintData.entity.status} / {osintData.entity.registration_status}</Text></View>
              <View style={styles.row}><Text style={styles.label}>Jurisdiction &amp; Authority</Text><Text style={styles.value}>{osintData.entity.jurisdiction} · {osintData.entity.registration_authority} ({osintData.entity.registration_number})</Text></View>
              <View style={styles.row}><Text style={styles.label}>Headquarters</Text><Text style={styles.value}>{osintData.entity.hq_city}, {osintData.entity.hq_country}</Text></View>
              <View style={{ marginTop: 6 }}>
                {(osintData.findings || []).map((f, i) => (
                  <View key={i} style={f.tone === 'positive' ? styles.findingBox : styles.warnBox}>
                    <Text style={f.tone === 'positive' ? styles.findingText : styles.warnText}>
                      [{f.status}] {f.source} ({f.date}) — {f.text}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          ) : (
            <View style={styles.warnBox}>
              <Text style={styles.warnText}>
                No live GLEIF LEI match was attached to this export. Query /dashboard/osint for manual corporate lookup.
              </Text>
            </View>
          )}
        </View>

        {/* DISCLAIMER */}
        <Text style={styles.disclaimer}>
          Disclaimer: Generated automatically by QuantVista AI v5.0 (Apache-2.0) for informational and educational research only. Not financial, investment, or legal advice.
          OSINT entries use lawful corporate/institutional public records only (GLEIF CC0) and never include private-person surveillance.
        </Text>
      </Page>
    </Document>
  )
}
