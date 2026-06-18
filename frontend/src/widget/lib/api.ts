/**
 * Network layer — the only place the widget talks to the server. It targets
 * the same endpoints a compatible backend serves:
 *   GET  /api/v1/ai/health
 *   POST /api/v1/ai/chat            (single JSON response)
 *   POST /api/v1/ai/chat?stream=1   (text/event-stream: delta / done / error)
 */
import { fetchEventSource } from '@microsoft/fetch-event-source'
import type { ChatConfig, ChatResponse, ChatUsage, HealthResponse, Message } from '../types'

function buildHeaders(config: ChatConfig, json: boolean): Record<string, string> {
  return {
    ...(json ? { 'Content-Type': 'application/json' } : {}),
    ...(config.getAuthHeader?.() ?? {}),
  }
}

export async function getHealth(config: ChatConfig, signal?: AbortSignal): Promise<HealthResponse> {
  const base = config.apiBaseUrl ?? ''
  const res = await fetch(`${base}/api/v1/ai/health`, {
    headers: buildHeaders(config, false),
    signal,
  })
  if (!res.ok) throw new Error(`health check failed (${res.status})`)
  return (await res.json()) as HealthResponse
}

export interface ChatResult {
  response: string
  model: string
  stop_reason: string
  usage: ChatUsage
}

export interface ChatRequestBody {
  message: string
  conversation: Message[]
}

export interface SendChatOptions {
  stream?: boolean
  signal?: AbortSignal
  /** Called with the FULL accumulated text so far (idempotent to apply). */
  onDelta?: (fullText: string) => void
}

const EMPTY_USAGE: ChatUsage = { input_tokens: 0, output_tokens: 0 }

export async function sendChat(
  config: ChatConfig,
  body: ChatRequestBody,
  opts: SendChatOptions = {},
): Promise<ChatResult> {
  return opts.stream ? streamChat(config, body, opts) : postChat(config, body, opts)
}

async function postChat(
  config: ChatConfig,
  body: ChatRequestBody,
  opts: SendChatOptions,
): Promise<ChatResult> {
  const base = config.apiBaseUrl ?? ''
  const res = await fetch(`${base}/api/v1/ai/chat`, {
    method: 'POST',
    headers: buildHeaders(config, true),
    body: JSON.stringify(body),
    signal: opts.signal,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'AI service unavailable' }))
    throw new Error(err.detail || `chat failed (${res.status})`)
  }
  const data = (await res.json()) as ChatResponse
  return {
    response: data.response,
    model: data.model,
    stop_reason: data.stop_reason,
    usage: data.usage ?? EMPTY_USAGE,
  }
}

async function streamChat(
  config: ChatConfig,
  body: ChatRequestBody,
  opts: SendChatOptions,
): Promise<ChatResult> {
  const base = config.apiBaseUrl ?? ''
  let acc = ''
  let done: ChatResult | null = null
  let failure: string | null = null

  await fetchEventSource(`${base}/api/v1/ai/chat?stream=1`, {
    method: 'POST',
    headers: buildHeaders(config, true),
    body: JSON.stringify(body),
    signal: opts.signal,
    // Keep streaming even when the tab is backgrounded; the default behavior
    // closes the connection on visibility change, which truncates replies.
    openWhenHidden: true,
    async onopen(res) {
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: `chat failed (${res.status})` }))
        throw new Error(err.detail || `chat failed (${res.status})`)
      }
    },
    onmessage(ev) {
      if (!ev.data) return
      if (ev.event === 'delta') {
        const { text } = JSON.parse(ev.data) as { text: string }
        acc += text
        opts.onDelta?.(acc)
      } else if (ev.event === 'done') {
        const meta = JSON.parse(ev.data) as Omit<ChatResult, 'response'>
        done = { response: acc, model: meta.model, stop_reason: meta.stop_reason, usage: meta.usage ?? EMPTY_USAGE }
      } else if (ev.event === 'error') {
        const { detail } = JSON.parse(ev.data) as { detail?: string }
        failure = detail || 'stream error'
      }
    },
    onerror(err) {
      // Throwing makes the failure fatal — the library otherwise retries.
      throw err
    },
  })

  if (failure) throw new Error(failure)
  // Stream closed without an explicit `done` event: return what we assembled.
  return done ?? { response: acc, model: '', stop_reason: 'end_turn', usage: EMPTY_USAGE }
}
