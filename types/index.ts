export interface PromptFile {
  version: string
  title: string
  description: string
  model: {
    provider: string
    name: string
    app: string
  }
  parameters: {
    temperature: number
    top_p: number
    max_tokens: number
    seed?: number
  }
  prompts: {
    system: string
    user: string
  }
  tags: string[]
  created_at: string
  author: string
}

export interface PromptMeta {
  slug: string
  title: string
  description: string
  provider: string
  model: string
  tags: string[]
  created_at: string
  author: string
}
