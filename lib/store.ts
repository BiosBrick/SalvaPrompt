import { Session } from "next-auth"
import { cookies } from "next/headers"
import { PromptFile } from "@/types"

import {
  getOctokit,
  listVaultRepos as ghListVaults,
  getRepoVisibility as ghGetVisibility,
  setRepoVisibility as ghSetVisibility,
  ensureRepo as ghEnsureRepo,
  savePrompt as ghSavePrompt,
  listPrompts as ghListPrompts,
  getPromptBySlug as ghGetPrompt,
  deletePrompt as ghDeletePrompt,
  VAULT_SUFFIX,
  isVaultRepo,
} from "./github"
import {
  bbListRepos,
  bbGetVisibility,
  bbSetVisibility,
  bbEnsureRepo,
  bbCreateRepo,
  bbRepoExists,
  bbSavePrompt,
  bbListPrompts,
  bbGetPromptBySlug,
  bbDeletePrompt,
  bbDeleteRepo,
} from "./bitbucket"

export type Provider = "github" | "bitbucket"

export const BB_WORKSPACE_COOKIE = "bb_workspace"

type Ctx = { provider: Provider; token: string; username: string }

async function ctx(session: Session | null): Promise<Ctx> {
  if (!session?.accessToken || !session?.username) throw new Error("Unauthorized")
  const provider: Provider = session.provider === "bitbucket" ? "bitbucket" : "github"
  let username = session.username
  if (provider === "bitbucket") {
    const c = await cookies()
    const ws = c.get(BB_WORKSPACE_COOKIE)?.value
    if (ws) username = ws
  }
  return { provider, token: session.accessToken, username }
}

export async function listVaults(session: Session | null): Promise<string[]> {
  const { provider, token, username } = await ctx(session)
  if (provider === "bitbucket") {
    const all = await bbListRepos(token, username)
    return all.filter(isVaultRepo)
  }
  return ghListVaults(getOctokit(token))
}

export async function getVisibility(
  session: Session | null,
  repo: string
): Promise<"public" | "private" | null> {
  const { provider, token, username } = await ctx(session)
  if (provider === "bitbucket") return bbGetVisibility(token, username, repo)
  return ghGetVisibility(getOctokit(token), username, repo)
}

export async function setVisibility(
  session: Session | null,
  repo: string,
  isPrivate: boolean
): Promise<void> {
  const { provider, token, username } = await ctx(session)
  if (provider === "bitbucket") return bbSetVisibility(token, username, repo, isPrivate)
  return ghSetVisibility(getOctokit(token), username, repo, isPrivate)
}

export async function ensureRepo(
  session: Session | null,
  repo: string,
  isPrivate = false
): Promise<void> {
  const { provider, token, username } = await ctx(session)
  if (provider === "bitbucket") return bbEnsureRepo(token, username, repo, isPrivate)
  return ghEnsureRepo(getOctokit(token), username, repo, isPrivate)
}

export async function repoExists(session: Session | null, repo: string): Promise<boolean> {
  const { provider, token, username } = await ctx(session)
  if (provider === "bitbucket") return bbRepoExists(token, username, repo)
  try {
    await getOctokit(token).repos.get({ owner: username, repo })
    return true
  } catch {
    return false
  }
}

export async function createVault(
  session: Session | null,
  repo: string,
  isPrivate: boolean
): Promise<void> {
  const { provider, token, username } = await ctx(session)
  if (provider === "bitbucket") return bbCreateRepo(token, username, repo, isPrivate)
  await getOctokit(token).repos.createForAuthenticatedUser({
    name: repo,
    description: "SalvaPrompt — prompt storage",
    private: isPrivate,
    auto_init: true,
  })
}

export async function deleteVault(
  session: Session | null,
  repo: string
): Promise<void> {
  const { provider, token, username } = await ctx(session)
  if (provider === "bitbucket") return bbDeleteRepo(token, username, repo)
  await getOctokit(token).repos.delete({ owner: username, repo })
}

export async function savePrompt(
  session: Session | null,
  repo: string,
  slug: string,
  data: PromptFile
): Promise<void> {
  const { provider, token, username } = await ctx(session)
  if (provider === "bitbucket") return bbSavePrompt(token, username, repo, slug, data)
  return ghSavePrompt(getOctokit(token), username, repo, slug, data)
}

export async function listPrompts(
  session: Session | null,
  repo: string
): Promise<{ slug: string; path: string }[]> {
  const { provider, token, username } = await ctx(session)
  if (provider === "bitbucket") return bbListPrompts(token, username, repo)
  return ghListPrompts(getOctokit(token), username, repo)
}

export async function getPromptBySlug(
  session: Session | null,
  repo: string,
  slug: string
): Promise<PromptFile | null> {
  const { provider, token, username } = await ctx(session)
  if (provider === "bitbucket") return bbGetPromptBySlug(token, username, repo, slug)
  return ghGetPrompt(getOctokit(token), username, repo, slug)
}

export async function deletePrompt(
  session: Session | null,
  repo: string,
  slug: string
): Promise<void> {
  const { provider, token, username } = await ctx(session)
  if (provider === "bitbucket") return bbDeletePrompt(token, username, repo, slug)
  return ghDeletePrompt(getOctokit(token), username, repo, slug)
}

export { VAULT_SUFFIX }
