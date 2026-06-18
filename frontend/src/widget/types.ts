/**
 * Shared types for the chat widget. The API shapes intentionally mirror the
 * backend contract (POST /api/v1/ai/chat, GET /api/v1/ai/health) so the
 * widget can talk to a compatible server unchanged.
 */

export type Role = 'user' | 'assistant'

export interface Message {
  role: Role
  content: string
}

export interface ChatUsage {
  input_tokens: number
  output_tokens: number
}

/** Response shape of POST /api/v1/ai/chat (non-streaming). */
export interface ChatResponse {
  response: string
  model: string
  stop_reason: string
  usage: ChatUsage
  /** Opaque context metadata; unused by the widget but kept for parity. */
  context_used?: Record<string, unknown>
}

/** Response shape of GET /api/v1/ai/health. */
export interface HealthResponse {
  status: 'available' | 'not_configured'
  model: string
  provider: string
}

export type AiStatus = 'checking' | 'available' | 'not_configured' | 'offline'

/**
 * Host-supplied configuration. Every field is optional with a safe default so
 * the widget works standalone; a host app injects auth, branding, etc. here.
 */
export interface ChatConfig {
  /** Base URL for the API. Defaults to '' (same-origin /api/v1/ai/*). */
  apiBaseUrl?: string
  /** Returns extra request headers (e.g. an Authorization bearer). Off by default. */
  getAuthHeader?: () => Record<string, string>
  /** Show the in-panel light/dark toggle. Hosts with a global theme set this false. */
  showThemeToggle?: boolean
  /** Suggested prompts shown in the empty state. */
  suggestedPrompts?: string[]
  /** Panel title. */
  title?: string
  /** Use SSE streaming. Defaults to true; falls back to a single JSON response. */
  stream?: boolean
  /** Launcher corner. Defaults to 'bottom-right'. */
  position?: 'bottom-right' | 'bottom-left'
}

/** Config after defaults are applied (everything except optional callbacks). */
export type ResolvedConfig = Required<Omit<ChatConfig, 'getAuthHeader'>> &
  Pick<ChatConfig, 'getAuthHeader'>
