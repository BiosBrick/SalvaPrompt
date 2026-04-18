import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getPromptBySlug, deletePrompt } from "@/lib/store"
import { DEFAULT_REPO } from "@/lib/github"

function getRepo(req: NextRequest) {
  return req.headers.get("x-repo") || DEFAULT_REPO
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const session = await getServerSession(authOptions)
  if (!session?.accessToken || !session?.username) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const repo = getRepo(req)
  const data = await getPromptBySlug(session, repo, slug)
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 })

  return NextResponse.json({ slug, ...data })
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const session = await getServerSession(authOptions)
  if (!session?.accessToken || !session?.username) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const repo = getRepo(req)
  await deletePrompt(session, repo, slug)
  return NextResponse.json({ ok: true })
}
