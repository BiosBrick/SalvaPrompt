import { AuthOptions } from "next-auth"
import GithubProvider from "next-auth/providers/github"

type BitbucketProfile = {
  uuid: string
  username: string
  nickname?: string
  display_name?: string
  workspace?: string
  links?: { avatar?: { href?: string } }
}

export const authOptions: AuthOptions = {
  debug: true,
  providers: [
    GithubProvider({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
      authorization: {
        params: { scope: "read:user repo" },
      },
    }),
    {
      id: "bitbucket",
      name: "Bitbucket",
      type: "oauth",
      clientId: process.env.BITBUCKET_ID,
      clientSecret: process.env.BITBUCKET_SECRET,
      authorization: {
        url: "https://bitbucket.org/site/oauth2/authorize",
        params: { response_type: "code", scope: "" },
      },
      idToken: false,
      checks: ["state"],
      token: {
        url: "https://bitbucket.org/site/oauth2/access_token",
        async request({ params, provider }) {
          const basic = Buffer.from(
            `${provider.clientId}:${provider.clientSecret}`
          ).toString("base64")
          const res = await fetch("https://bitbucket.org/site/oauth2/access_token", {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              Authorization: `Basic ${basic}`,
            },
            body: new URLSearchParams({
              grant_type: "authorization_code",
              code: params.code as string,
              redirect_uri: provider.callbackUrl,
            }),
          })
          const tokens = await res.json()
          if (!res.ok) throw new Error(`Bitbucket token ${res.status}: ${JSON.stringify(tokens)}`)
          return { tokens }
        },
      },
      userinfo: {
        url: "https://api.bitbucket.org/2.0/user",
        async request({ tokens }) {
          const h = { Authorization: `Bearer ${tokens.access_token}` }
          const [userRes, wsRes] = await Promise.all([
            fetch("https://api.bitbucket.org/2.0/user", { headers: h }),
            fetch("https://api.bitbucket.org/2.0/workspaces?role=owner&pagelen=10", { headers: h }),
          ])
          if (!userRes.ok) throw new Error(`Bitbucket user ${userRes.status}`)
          const user = await userRes.json()
          let workspace: string | undefined
          if (wsRes.ok) {
            const ws = (await wsRes.json()) as { values: { slug: string }[] }
            workspace = ws.values?.[0]?.slug
          }
          return { ...user, workspace: workspace ?? user.nickname ?? user.username }
        },
      },
      profile(profile: BitbucketProfile) {
        return {
          id: profile.uuid,
          name: profile.display_name || profile.nickname || profile.username,
          email: null,
          image: profile.links?.avatar?.href ?? null,
        }
      },
    },
  ],
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account) {
        token.accessToken = account.access_token
        token.refreshToken = account.refresh_token
        // NextAuth non calcola expires_at per handler custom: lo deriviamo da expires_in
        token.expiresAt =
          account.expires_at ??
          Math.floor(Date.now() / 1000) + ((account.expires_in as number | undefined) ?? 7200)
        token.provider = account.provider
        if (account.provider === "bitbucket") {
          const p = profile as BitbucketProfile
          token.username = p.workspace || p.nickname || p.username
        } else {
          token.username = (profile as { login?: string })?.login
        }
        return token
      }

      // Sessioni vecchie senza refreshToken: forza il re-login
      if (token.provider === "bitbucket" && !token.refreshToken) {
        token.error = "RefreshAccessTokenError"
        return token
      }

      // Rinnova il token Bitbucket 60 s prima della scadenza (o se expiresAt manca)
      const nowSec = Date.now() / 1000
      const needsRefresh =
        token.provider === "bitbucket" &&
        (!token.expiresAt || nowSec > (token.expiresAt as number) - 60)

      if (needsRefresh) {
        try {
          const basic = Buffer.from(
            `${process.env.BITBUCKET_ID}:${process.env.BITBUCKET_SECRET}`
          ).toString("base64")
          const res = await fetch("https://bitbucket.org/site/oauth2/access_token", {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              Authorization: `Basic ${basic}`,
            },
            body: new URLSearchParams({
              grant_type: "refresh_token",
              refresh_token: token.refreshToken as string,
            }),
          })
          const refreshed = await res.json()
          if (!res.ok) throw new Error(JSON.stringify(refreshed))
          token.accessToken = refreshed.access_token
          token.refreshToken = refreshed.refresh_token ?? token.refreshToken
          token.expiresAt = Math.floor(Date.now() / 1000) + (refreshed.expires_in as number)
          delete token.error
        } catch (err) {
          console.error("Bitbucket token refresh failed:", err)
          token.error = "RefreshAccessTokenError"
        }
      }

      return token
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken
      session.username = token.username
      session.provider = token.provider
      if (token.error) session.error = token.error as string
      return session
    },
  },
  pages: {
    signIn: "/",
  },
}
