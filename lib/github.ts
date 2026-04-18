import { Octokit } from "@octokit/rest"
import { PromptFile } from "@/types"

export const VAULT_SUFFIX = "-prti"
export const DEFAULT_REPO = "salvaprompt-data"
const PROMPTS_PATH = "prompts"

export function toVaultName(name: string) {
  return name.endsWith(VAULT_SUFFIX) ? name : `${name}${VAULT_SUFFIX}`
}

export function fromVaultName(name: string) {
  return name.endsWith(VAULT_SUFFIX) ? name.slice(0, -VAULT_SUFFIX.length) : name
}

export function isVaultRepo(name: string) {
  return name.endsWith(VAULT_SUFFIX)
}

export function getOctokit(token: string) {
  return new Octokit({ auth: token })
}

export async function ensureRepo(
  octokit: Octokit,
  username: string,
  repoName: string,
  isPrivate = false
) {
  try {
    await octokit.repos.get({ owner: username, repo: repoName })
  } catch {
    await octokit.repos.createForAuthenticatedUser({
      name: repoName,
      description: "SalvaPrompt — prompt storage",
      private: isPrivate,
      auto_init: true,
    })
    await new Promise((r) => setTimeout(r, 1500))
  }
}

export async function listUserRepos(octokit: Octokit): Promise<string[]> {
  const { data } = await octokit.repos.listForAuthenticatedUser({
    per_page: 100,
    sort: "updated",
  })
  return data.map((r) => r.name)
}

export async function listVaultRepos(octokit: Octokit): Promise<string[]> {
  const repos = await listUserRepos(octokit)
  return repos.filter(isVaultRepo)
}

export async function getRepoVisibility(
  octokit: Octokit,
  username: string,
  repoName: string
): Promise<"public" | "private" | null> {
  try {
    const { data } = await octokit.repos.get({ owner: username, repo: repoName })
    return data.private ? "private" : "public"
  } catch {
    return null
  }
}

export async function setRepoVisibility(
  octokit: Octokit,
  username: string,
  repoName: string,
  isPrivate: boolean
): Promise<void> {
  await octokit.repos.update({ owner: username, repo: repoName, private: isPrivate })
}

export async function savePrompt(
  octokit: Octokit,
  username: string,
  repoName: string,
  slug: string,
  data: PromptFile
): Promise<void> {
  const path = `${PROMPTS_PATH}/${slug}.prt`
  const content = Buffer.from(JSON.stringify(data, null, 2)).toString("base64")

  let sha: string | undefined
  try {
    const { data: existing } = await octokit.repos.getContent({
      owner: username,
      repo: repoName,
      path,
    })
    if (!Array.isArray(existing)) sha = existing.sha
  } catch {}

  await octokit.repos.createOrUpdateFileContents({
    owner: username,
    repo: repoName,
    path,
    message: sha ? `Update prompt: ${data.title}` : `Add prompt: ${data.title}`,
    content,
    ...(sha ? { sha } : {}),
  })
}

export async function listPrompts(
  octokit: Octokit,
  username: string,
  repoName: string
): Promise<{ slug: string; path: string }[]> {
  try {
    const { data } = await octokit.repos.getContent({
      owner: username,
      repo: repoName,
      path: PROMPTS_PATH,
    })
    if (!Array.isArray(data)) return []
    return data
      .filter((f) => f.name.endsWith(".prt"))
      .map((f) => ({ slug: f.name.replace(".prt", ""), path: f.path }))
  } catch {
    return []
  }
}

export async function getPromptBySlug(
  octokit: Octokit,
  username: string,
  repoName: string,
  slug: string
): Promise<PromptFile | null> {
  try {
    const { data } = await octokit.repos.getContent({
      owner: username,
      repo: repoName,
      path: `${PROMPTS_PATH}/${slug}.prt`,
    })
    if (Array.isArray(data) || !("content" in data)) return null
    const json = Buffer.from(data.content, "base64").toString("utf-8")
    return JSON.parse(json) as PromptFile
  } catch {
    return null
  }
}

export async function deletePrompt(
  octokit: Octokit,
  username: string,
  repoName: string,
  slug: string
): Promise<void> {
  const path = `${PROMPTS_PATH}/${slug}.prt`
  const { data } = await octokit.repos.getContent({
    owner: username,
    repo: repoName,
    path,
  })
  if (Array.isArray(data) || !("sha" in data)) return
  await octokit.repos.deleteFile({
    owner: username,
    repo: repoName,
    path,
    message: `Delete prompt: ${slug}`,
    sha: data.sha,
  })
}
