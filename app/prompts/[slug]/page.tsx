import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect, notFound } from "next/navigation"
import { getPromptBySlug } from "@/lib/store"
import { DEFAULT_REPO } from "@/lib/github"
import { Navbar } from "@/components/Navbar"
import { PromptDetail } from "@/components/PromptDetail"
import { BackLink } from "@/components/BackLink"

export default async function PromptPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ repo?: string }>
}) {
  const { slug } = await params
  const { repo = DEFAULT_REPO } = await searchParams
  const session = await getServerSession(authOptions)
  if (!session?.accessToken || !session?.username) redirect("/")

  const prompt = await getPromptBySlug(session, repo, slug)
  if (!prompt) notFound()

  return (
    <div className="min-h-screen page-bg">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 md:px-6 py-10 md:py-14">
        <BackLink />
        <PromptDetail slug={slug} repo={repo} prompt={prompt} />
      </main>
    </div>
  )
}
