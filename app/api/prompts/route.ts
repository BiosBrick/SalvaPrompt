import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { ensureRepo, savePrompt, listPrompts, getPromptBySlug } from "@/lib/store"
import { DEFAULT_REPO } from "@/lib/github"
import { slugify } from "@/lib/utils"
import { PromptFile } from "@/types"

function getRepo(req: NextRequest) {
  return req.headers.get("x-repo") || DEFAULT_REPO
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken || !session?.username) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const repo = getRepo(req)
  const slugs = await listPrompts(session, repo)

  const prompts = await Promise.all(
    slugs.map(async ({ slug }) => {
      const data = await getPromptBySlug(session, repo, slug)
      return data ? { slug, ...data } : null
    })
  )

  return NextResponse.json(prompts.filter(Boolean))
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken || !session?.username) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()
  const repo = body.repo || DEFAULT_REPO

  await ensureRepo(session, repo, body.repoPrivate === true)

  const slug = slugify(body.title)
  const prompt: PromptFile = {
    version: "1.0",
    title: body.title,
    description: body.description ?? "",
    model: {
      provider: body.provider,
      name: body.modelName,
      app: body.app,
    },
    parameters: {
      temperature: Number(body.temperature),
      top_p: Number(body.top_p),
      max_tokens: Number(body.max_tokens),
      ...(body.seed !== "" && body.seed != null ? { seed: Number(body.seed) } : {}),
    },
    prompts: {
      system: body.systemPrompt ?? "",
      user: body.userPrompt ?? "",
    },
    tags: Array.isArray(body.tags) ? body.tags : [],
    created_at: new Date().toISOString(),
    author: session.username,
  }

  await savePrompt(session, repo, slug, prompt)
  return NextResponse.json({ slug, repo }, { status: 201 })
}
