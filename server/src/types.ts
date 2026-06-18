export interface ChatUsage {
  input_tokens: number
  output_tokens: number
}

export interface ChatMessage {
  role: string
  content: string
}

export interface ChatBody {
  message: string
  conversation?: ChatMessage[]
}

/** Non-streaming response shape (matches the frontend + a compatible backend). */
export interface ChatResult {
  response: string
  model: string
  stop_reason: string
  usage: ChatUsage
  context_used: Record<string, never>
}

/** Terminal `done` event payload for the streaming path. */
export interface DonePayload {
  model: string
  stop_reason: string
  usage: ChatUsage
}

export interface HealthPayload {
  status: 'available' | 'not_configured'
  model: string
  provider: string
}

/** Streaming sink — the handler pushes events; adapters turn them into SSE. */
export interface StreamSink {
  delta: (text: string) => void
  done: (meta: DonePayload) => void
  error: (detail: string) => void
}

/** Carries an HTTP status so adapters can map errors to a response code. */
export class HttpError extends Error {
  constructor(public status: number, public detail: string) {
    super(detail)
    this.name = 'HttpError'
  }
}
