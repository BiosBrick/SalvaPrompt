import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { BB_WORKSPACE_COOKIE } from "@/lib/store"

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken || session.provider !== "bitbucket") {
    console.error("[workspace GET] no session or wrong provider", {
      hasToken: !!session?.accessToken,
      provider: session?.provider,
    })
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  // Le API Bitbucket per listare workspace sono rimosse (CHANGE-2770).
  // Restituiamo lo slug dal profilo OAuth come suggerimento editabile.
  return NextResponse.json({ slug: session.username ?? "" })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken || session.provider !== "bitbucket") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { slug } = await req.json()
  if (!slug || typeof slug !== "string") {
    return NextResponse.json({ error: "Slug mancante" }, { status: 400 })
  }
  const res = await fetch(`https://api.bitbucket.org/2.0/workspaces/${slug}`, {
    headers: { Authorization: `Bearer ${session.accessToken}` },
    cache: "no-store",
  })
  if (!res.ok) {
    return NextResponse.json(
      { error: `Workspace "${slug}" non trovato o non accessibile` },
      { status: 404 }
    )
  }
  const response = NextResponse.json({ ok: true, slug })
  response.cookies.set(BB_WORKSPACE_COOKIE, slug, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  })
  return response
}
