import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Navbar } from "@/components/Navbar"
import { PromptForm } from "@/components/PromptForm"
import { NewPromptHeader } from "@/components/NewPromptHeader"

export default async function NewPromptPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/")

  return (
    <div className="min-h-screen page-bg">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 md:px-6 py-10 md:py-14">
        <NewPromptHeader />
        <PromptForm />
      </main>
    </div>
  )
}
