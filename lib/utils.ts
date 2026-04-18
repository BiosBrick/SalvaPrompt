export const DEFAULT_REPO = "salvaprompt-data"

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
}

export const PROVIDERS = ["openai", "anthropic", "google", "altro"] as const
export type Provider = (typeof PROVIDERS)[number]

export const PROVIDER_MODELS: Record<string, string[]> = {
  openai: ["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo", "o1", "o3"],
  anthropic: [
    "claude-opus-4-7",
    "claude-sonnet-4-6",
    "claude-haiku-4-5",
    "claude-3-5-sonnet-20241022",
  ],
  google: ["gemini-2.0-flash", "gemini-1.5-pro", "gemini-1.5-flash", "gemini-pro"],
  altro: [],
}

export const PROVIDER_APPS: Record<string, string[]> = {
  openai: ["ChatGPT web", "OpenAI API", "OpenAI Playground"],
  anthropic: ["Claude.ai", "Anthropic API", "Claude Code"],
  google: ["Gemini web", "Google AI Studio", "Vertex AI API"],
  altro: ["API", "Altro"],
}
