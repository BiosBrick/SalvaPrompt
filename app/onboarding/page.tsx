import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { listVaults, BB_WORKSPACE_COOKIE } from "@/lib/store"
import { OnboardingForm } from "@/components/OnboardingForm"
import { OnboardingHeader } from "@/components/OnboardingHeader"

export default async function OnboardingPage() {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken || !session?.username) redirect("/")

  if (session.provider === "bitbucket") {
    const c = await cookies()
    if (!c.get(BB_WORKSPACE_COOKIE)?.value) redirect("/setup/workspace")
  }

  const vaults = await listVaults(session)
  if (vaults.length > 0) redirect("/dashboard")

  return (
    <main className="min-h-screen flex items-center justify-center px-4 page-bg">
      <div className="w-full max-w-md space-y-8 py-10">
        <OnboardingHeader />
        <OnboardingForm username={session.username!} />
      </div>
    </main>
  )
}
