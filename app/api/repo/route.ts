import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getVisibility, setVisibility, listVaults, deleteVault } from "@/lib/store"
import { DEFAULT_REPO, isVaultRepo } from "@/lib/github"

function getRepo(req: NextRequest) {
  return req.nextUrl.searchParams.get("repo") || DEFAULT_REPO
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken || !session?.username) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const [visibility, repos] = await Promise.all([
    getVisibility(session, getRepo(req)),
    listVaults(session),
  ])
  return NextResponse.json({ visibility, repos })
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken || !session?.username) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const repo = req.nextUrl.searchParams.get("repo")
  if (!repo || !isVaultRepo(repo)) {
    return NextResponse.json({ error: "Solo i vault (-prti) possono essere eliminati" }, { status: 400 })
  }
  try {
    await deleteVault(session, repo)
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
  return NextResponse.json({ ok: true })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken || !session?.username) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { isPrivate, repo } = await req.json()
  await setVisibility(session, repo || DEFAULT_REPO, isPrivate)
  return NextResponse.json({ ok: true })
}
