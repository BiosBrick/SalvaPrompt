# SalvaPrompt

**SalvaPrompt** is an open-source web app that lets you save, organise, and retrieve your AI prompts — stored directly in your own Git repository (GitHub or Bitbucket). No vendor lock-in, no third-party database: your prompts live in a repo you control.

---

## Features

- **Sign in with GitHub or Bitbucket** via OAuth
- **Save prompts** as versioned `.prt` files in your repo
- **Browse & search** your prompt library from a clean dashboard
- **Public / private vault** — choose the visibility of your prompt repo
- **Maintenance mode** — redirect all traffic to a status page with one env var
- **Self-hostable** — deploy anywhere that runs Node.js (Vercel, Hostinger, VPS…)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 14](https://nextjs.org) (App Router) |
| Auth | [NextAuth.js v4](https://next-auth.js.org) |
| Styling | [Tailwind CSS](https://tailwindcss.com) |
| Storage | GitHub API / Bitbucket API (your own repo) |
| Runtime | Node.js |

---

## Getting Started

### 1. Clone the repo

```bash
git clone https://gitlab.com/your-username/salvaprompt.git
cd salvaprompt
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example file and fill in your values:

```bash
cp .env.local.example .env.local
```

See the [Environment Variables](#environment-variables) section below for the full reference.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NEXTAUTH_SECRET` | ✅ | Random secret for signing sessions. Generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | ✅ | Public base URL of the app (e.g. `https://yourdomain.com`) |
| `GITHUB_ID` | ✅ | GitHub OAuth App Client ID |
| `GITHUB_SECRET` | ✅ | GitHub OAuth App Client Secret |
| `BITBUCKET_ID` | ⚠️ | Bitbucket OAuth Consumer Key (required if Bitbucket login is enabled) |
| `BITBUCKET_SECRET` | ⚠️ | Bitbucket OAuth Consumer Secret |
| `ENABLE_BITBUCKET` | — | Set to `false` to hide the Bitbucket login option. Defaults to `true` |
| `MAINTENANCE_MODE` | — | Set to `true` to redirect all traffic to `/maintenance` |
| `MAINTENANCE_UNTIL` | — | ISO 8601 date shown on the maintenance page (e.g. `2025-12-31T23:59:00Z`) |
| `PORT` | — | HTTP port for the standalone server. Defaults to `3000` |

### Setting up OAuth Apps

**GitHub**
1. Go to [GitHub Developer Settings](https://github.com/settings/developers) → *OAuth Apps* → *New OAuth App*
2. Set **Authorization callback URL** to `https://yourdomain.com/api/auth/callback/github`
3. Copy the Client ID and Client Secret into your `.env.local`

**Bitbucket**
1. Go to [Bitbucket Workspace Settings](https://bitbucket.org/account/settings/) → *OAuth consumers* → *Add consumer*
2. Grant **Account: Read** and **Repositories: Read & Write** permissions
3. Set **Callback URL** to `https://yourdomain.com/api/auth/callback/bitbucket`
4. Copy the Key and Secret into your `.env.local`

---

## Deployment

### Vercel (recommended)

```bash
npm i -g vercel
vercel
```

Set all environment variables in the Vercel dashboard under *Project → Settings → Environment Variables*.

### Standalone Node.js server (Hostinger, VPS, etc.)

```bash
npm run build
npm start          # starts server.js on PORT (default 3000)
```

The build uses `output: "standalone"` so the `.next/standalone` folder is fully self-contained.

---

## Project Structure

```
├── app/               # Next.js App Router pages & API routes
│   ├── api/           # Backend endpoints (auth, prompts, repo)
│   ├── dashboard/     # Prompt library view
│   ├── prompts/       # Create & view individual prompts
│   └── onboarding/    # First-time setup flow
├── components/        # Shared React components
├── lib/               # Auth config, Bitbucket client, utilities
├── types/             # TypeScript type definitions
└── middleware.ts      # Maintenance-mode redirect logic
```

---

## Contributing

Pull requests are welcome. For major changes please open an issue first to discuss what you'd like to change.

1. Fork the project
2. Create your feature branch (`git checkout -b feat/my-feature`)
3. Commit your changes (`git commit -m 'feat: add my feature'`)
4. Push to the branch (`git push origin feat/my-feature`)
5. Open a Pull Request

---

## License

[MIT](LICENSE)
