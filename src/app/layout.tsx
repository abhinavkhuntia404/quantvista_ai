import type { Metadata } from "next"
import "./globals.css"
import AuthProvider from "@/components/AuthProvider"
import { ThemeProvider } from "@/components/ThemeProvider"

export const metadata: Metadata = {
  title: "QuantVista AI — Open-Source Financial Intelligence Workstation",
  description: "100% free, open-source quantitative research, risk analytics, Monte Carlo modeling, and financial intelligence workstation.",
  keywords: ["quantitative analysis", "open source finance", "Monte Carlo", "financial intelligence", "risk analytics", "portfolio lab", "India markets"],
  openGraph: {
    title: "QuantVista AI — Open-Source Financial Intelligence Workstation",
    description: "Institutional-grade quantitative research and market intelligence. Open source under Apache 2.0, zero paywalls.",
    type: "website",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <AuthProvider>
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
