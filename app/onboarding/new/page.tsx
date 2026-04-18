import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Navbar } from "@/components/Navbar"
import { OnboardingForm } from "@/components/OnboardingForm"
import { NewVaultHeader } from "@/components/NewVaultHeader"

export default async function NewVaultPage() {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken || !session?.username) redirect("/")

  return (
    <div className="min-h-screen page-bg">
      <Navbar />
      <main className="max-w-md mx-auto px-4 md:px-6 py-10 md:py-14">
        <NewVaultHeader />
        <div className="mt-8">
          <OnboardingForm username={session.username!} />
        </div>
      </main>
    </div>
  )
}
