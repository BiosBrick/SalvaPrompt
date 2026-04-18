import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

const MAINTENANCE = process.env.MAINTENANCE_MODE === "true"

export function middleware(req: NextRequest) {
  if (!MAINTENANCE) return NextResponse.next()

  // Lascia passare la pagina di manutenzione stessa
  if (req.nextUrl.pathname === "/maintenance") return NextResponse.next()

  return NextResponse.redirect(new URL("/maintenance", req.url))
}

export const config = {
  matcher: ["/((?!_next|favicon.ico|api/auth).*)"],
}
