import { PromptFile } from "@/types"

const API = "https://api.bitbucket.org/2.0"
const PROMPTS_PATH = "prompts"

type BBRepo = {
  name: string
  slug: string
  is_private: boolean
  mainbranch?: { name: string } | null
}

function headers(token: string, extra: Record<string, string> = {}) {
  return { Authorization: `Bearer ${token}`, ...extra }
}

async function bbFetch(token: string, path: string, init: RequestInit = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { ...headers(token), ...(init.headers as Record<string, string> | undefined) },
    cache: "no-store",
  })
  return res
}

async function bbJson<T = unknown>(token: string, path: string, init: RequestInit = {}): Promise<T> {
  const res = await bbFetch(token, path, init)
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(`Bitbucket ${res.status}: ${text}`)
  }
  return (await res.json()) as T
}

export async function bbDeleteRepo(
  token: string,
  workspace: string,
  repo: string
): Promise<void> {
  const res = await bbFetch(token, `/repositories/${workspace}/${repo}`, { method: "DELETE" })
  if (!res.ok && res.status !== 404) {
    const text = await res.text().catch(() => "")
    throw new Error(`Bitbucket delete repo ${res.status}: ${text}`)
  }
}

export async function bbRepoExists(token: string, workspace: string, repo: string): Promise<boolean> {
  const res = await bbFetch(token, `/repositories/${workspace}/${repo}`)
  return res.ok
}

export async function bbGetRepo(token: string, workspace: string, repo: string): Promise<BBRepo | null> {
  const res = await bbFetch(token, `/repositories/${workspace}/${repo}`)
  if (!res.ok) return null
  return (await res.json()) as BBRepo
}

async function bbMainBranch(token: string, workspace: string, repo: string): Promise<string> {
  const info = await bbGetRepo(token, workspace, repo)
  return info?.mainbranch?.name || "main"
}

async function bbInitialCommit(token: string, workspace: string, repo: string) {
  const body = new FormData()
  body.append("README.md", "# SalvaPrompt vault\n")
  body.append("message", "Initial commit")
  body.append("branch", "main")
  const res = await bbFetch(token, `/repositories/${workspace}/${repo}/src`, {
    method: "POST",
    body,
  })
  if (!res.ok && res.status !== 409) {
    const text = await res.text().catch(() => "")
    throw new Error(`Bitbucket init ${res.status}: ${text}`)
  }
}

export async function bbCreateRepo(
  token: string,
  workspace: string,
  repo: string,
  isPrivate: boolean
): Promise<void> {
  const res = await bbFetch(token, `/repositories/${workspace}/${repo}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      scm: "git",
      is_private: isPrivate,
      description: "SalvaPrompt — prompt storage",
    }),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(`Bitbucket create ${res.status}: ${text}`)
  }
  await bbInitialCommit(token, workspace, repo)
  await new Promise((r) => setTimeout(r, 800))
}

export async function bbEnsureRepo(
  token: string,
  workspace: string,
  repo: string,
  isPrivate = false
): Promise<void> {
  if (await bbRepoExists(token, workspace, repo)) return
  await bbCreateRepo(token, workspace, repo, isPrivate)
}

export async function bbListRepos(token: string, workspace: string): Promise<string[]> {
  const names: string[] = []
  let url: string | null = `/repositories/${workspace}?pagelen=100&sort=-updated_on&fields=next,values.name`
  while (url) {
    const res = await bbFetch(token, url)
    if (res.status === 404) return []
    if (!res.ok) {
      const text = await res.text().catch(() => "")
      throw new Error(`Bitbucket ${res.status}: ${text}`)
    }
    const data = (await res.json()) as { values: { name: string }[]; next?: string }
    names.push(...data.values.map((r) => r.name))
    url = data.next ? data.next.replace(API, "") : null
  }
  return names
}

export async function bbGetVisibility(
  token: string,
  workspace: string,
  repo: string
): Promise<"public" | "private" | null> {
  const info = await bbGetRepo(token, workspace, repo)
  if (!info) return null
  return info.is_private ? "private" : "public"
}

export async function bbSetVisibility(
  token: string,
  workspace: string,
  repo: string,
  isPrivate: boolean
): Promise<void> {
  const res = await bbFetch(token, `/repositories/${workspace}/${repo}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ is_private: isPrivate }),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(`Bitbucket visibility ${res.status}: ${text}`)
  }
}

export async function bbSavePrompt(
  token: string,
  workspace: string,
  repo: string,
  slug: string,
  data: PromptFile
): Promise<void> {
  const branch = await bbMainBranch(token, workspace, repo)
  const path = `${PROMPTS_PATH}/${slug}.prt`
  const body = new FormData()
  body.append(path, JSON.stringify(data, null, 2))
  body.append("message", `Save prompt: ${data.title}`)
  body.append("branch", branch)
  const res = await bbFetch(token, `/repositories/${workspace}/${repo}/src`, {
    method: "POST",
    body,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(`Bitbucket save ${res.status}: ${text}`)
  }
}

export async function bbListPrompts(
  token: string,
  workspace: string,
  repo: string
): Promise<{ slug: string; path: string }[]> {
  const branch = await bbMainBranch(token, workspace, repo)
  const res = await bbFetch(
    token,
    `/repositories/${workspace}/${repo}/src/${branch}/${PROMPTS_PATH}/?pagelen=100`
  )
  if (!res.ok) return []
  const data = (await res.json()) as { values: { path: string; type: string }[] }
  return data.values
    .filter((f) => f.type === "commit_file" && f.path.endsWith(".prt"))
    .map((f) => ({ slug: f.path.split("/").pop()!.replace(".prt", ""), path: f.path }))
}

export async function bbGetPromptBySlug(
  token: string,
  workspace: string,
  repo: string,
  slug: string
): Promise<PromptFile | null> {
  const branch = await bbMainBranch(token, workspace, repo)
  const res = await bbFetch(
    token,
    `/repositories/${workspace}/${repo}/src/${branch}/${PROMPTS_PATH}/${slug}.prt`
  )
  if (!res.ok) return null
  const text = await res.text()
  try {
    return JSON.parse(text) as PromptFile
  } catch {
    return null
  }
}

export async function bbDeletePrompt(
  token: string,
  workspace: string,
  repo: string,
  slug: string
): Promise<void> {
  const branch = await bbMainBranch(token, workspace, repo)
  const path = `${PROMPTS_PATH}/${slug}.prt`
  const body = new FormData()
  body.append("files", path)
  body.append("message", `Delete prompt: ${slug}`)
  body.append("branch", branch)
  const res = await bbFetch(token, `/repositories/${workspace}/${repo}/src`, {
    method: "POST",
    body,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(`Bitbucket delete ${res.status}: ${text}`)
  }
}
