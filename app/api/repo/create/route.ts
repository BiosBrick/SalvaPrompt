import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { toVaultName } from "@/lib/github"
import { repoExists, createVault } from "@/lib/store"

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken || !session?.username) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { name, isPrivate } = await req.json()
  if (!name || typeof name !== "string") {
    return NextResponse.json({ error: "Nome non valido" }, { status: 400 })
  }

  const repoName = toVaultName(name.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-"))

  if (await repoExists(session, repoName)) {
    return NextResponse.json({ error: "Esiste già un vault con questo nome" }, { status: 409 })
  }

  try {
    await createVault(session, repoName, isPrivate ?? false)
  } catch (e) {
    console.error("createVault error:", e)
    const msg = e instanceof Error ? e.message : String(e)
    if (msg.includes("No workspace with identifier")) {
      return NextResponse.json(
        {
          error:
            "Nessun workspace Bitbucket trovato. Crea un workspace su https://bitbucket.org/account/create-workspace/ e riprova.",
        },
        { status: 400 }
      )
    }
    return NextResponse.json({ error: msg }, { status: 500 })
  }

  return NextResponse.json({ repo: repoName }, { status: 201 })
}
