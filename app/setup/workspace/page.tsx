import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Navbar } from "@/components/Navbar"
import { BitbucketWorkspaceSetup } from "@/components/BitbucketWorkspaceSetup"

export default async function SetupWorkspacePage() {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken) redirect("/")
  if (session.provider !== "bitbucket") redirect("/dashboard")

  return (
    <div className="min-h-screen page-bg">
      <Navbar />
      <main className="max-w-md mx-auto px-4 md:px-6 py-10 md:py-14">
        <BitbucketWorkspaceSetup defaultSlug={session.username ?? ""} />
      </main>
    </div>
  )
}
