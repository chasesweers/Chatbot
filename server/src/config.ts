import 'dotenv/config'

/**
 * Server configuration, read once from the environment. The Anthropic key is
 * read on demand (never captured into a constant, never logged or returned).
 */
export const AI_MODE: 'mock' | 'real' = process.env.AI_MODE === 'real' ? 'real' : 'mock'
export const AI_MODEL = process.env.AI_MODEL || 'claude-opus-4-8'
export const MAX_OUTPUT_TOKENS = Number.parseInt(process.env.AI_MAX_OUTPUT_TOKENS || '2048', 10)
export const PORT = Number.parseInt(process.env.PORT || '8787', 10)

export const hasApiKey = (): boolean => !!process.env.ANTHROPIC_API_KEY
