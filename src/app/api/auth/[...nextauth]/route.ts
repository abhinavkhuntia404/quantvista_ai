import { NextResponse } from "next/server"

// Auth walls are disabled in the 100% open-source QuantVista AI v5.0 workstation.
// Returning clean responses prevents NextAuth ServerError / OAuth crashes on stale links.
export async function GET(request: Request) {
  const { pathname } = new URL(request.url)
  if (pathname.endsWith("/session")) {
    return NextResponse.json({})
  }
  return NextResponse.redirect(new URL("/dashboard", request.url))
}

export async function POST() {
  return NextResponse.json({ ok: true, auth: "disabled" })
}
