import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { listVaults, BB_WORKSPACE_COOKIE } from "@/lib/store"
import { Navbar } from "@/components/Navbar"
import { DashboardClient } from "@/components/DashboardClient"

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken || !session?.username || session.error === "RefreshAccessTokenError") redirect("/")

  if (session.provider === "bitbucket") {
    const c = await cookies()
    if (!c.get(BB_WORKSPACE_COOKIE)?.value) redirect("/setup/workspace")
  }

  const vaults = await listVaults(session)
  if (vaults.length === 0) redirect("/onboarding")

  return (
    <div className="min-h-screen page-bg">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 md:px-6 py-10 md:py-14">
        <DashboardClient />
      </main>
    </div>
  )
}
