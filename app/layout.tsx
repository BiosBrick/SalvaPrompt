import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { SessionProvider } from "@/components/SessionProvider"
import { LanguageProvider } from "@/components/LanguageContext"
import { CookieBanner } from "@/components/CookieBanner"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "SalvaPrompt",
  description: "Salva, organizza e condividi i tuoi prompt AI",
  icons: { icon: "/icon.svg" },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <SessionProvider session={session}>
          <LanguageProvider>{children}</LanguageProvider>
          <CookieBanner />
        </SessionProvider>
      </body>
    </html>
  )
}
