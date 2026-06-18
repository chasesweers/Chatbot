import { AI_MODE, AI_MODEL, MAX_OUTPUT_TOKENS, hasApiKey } from './config'
import { HttpError } from './types'
import type { ChatBody, ChatResult, HealthPayload, StreamSink } from './types'
import { MOCK_MODEL, estimateTokens, mockChat, mockStream } from './mock'
import { realChat, realStream } from './anthropic'

// Re-export so HTTP adapters can map errors without reaching into ./types.
export { HttpError } from './types'
export type { ChatResult } from './types'

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export function getHealth(): HealthPayload {
  // Mock mode is always "available" (the whole point is a keyless demo); real
  // mode reports "not_configured" until a key is present.
  const configured = AI_MODE === 'mock' || hasApiKey()
  return {
    status: configured ? 'available' : 'not_configured',
    model: AI_MODEL,
    provider: AI_MODE === 'real' ? 'anthropic' : 'mock',
  }
}

function requireMessage(body: ChatBody | undefined): string {
  const message = (body?.message ?? '').toString()
  if (!message.trim()) throw new HttpError(400, 'message is required')
  return message
}

export async function runChat(body: ChatBody): Promise<ChatResult> {
  const message = requireMessage(body)
  if (AI_MODE === 'real') {
    if (!hasApiKey()) throw new HttpError(503, 'Anthropic API key not configured')
    return realChat({ message, conversation: body.conversation ?? [] }, MAX_OUTPUT_TOKENS)
  }
  return mockChat(message)
}

export async function streamChat(body: ChatBody, sink: StreamSink, signal?: AbortSignal): Promise<void> {
  let message: string
  try {
    message = requireMessage(body)
  } catch (e) {
    sink.error(e instanceof HttpError ? e.detail : 'invalid request')
    return
  }

  if (AI_MODE === 'real') {
    if (!hasApiKey()) {
      sink.error('Anthropic API key not configured')
      return
    }
    await realStream({ message, conversation: body.conversation ?? [] }, MAX_OUTPUT_TOKENS, sink, signal)
    return
  }

  let out = ''
  for await (const chunk of mockStream(message)) {
    if (signal?.aborted) return
    out += chunk
    sink.delta(chunk)
    await sleep(16)
  }
  sink.done({
    model: MOCK_MODEL,
    stop_reason: 'end_turn',
    usage: { input_tokens: estimateTokens(message), output_tokens: estimateTokens(out) },
  })
}
