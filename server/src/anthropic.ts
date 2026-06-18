import { AI_MODEL } from './config'
import type { ChatBody, ChatResult, StreamSink } from './types'

// A deliberately generic assistant prompt. A host app that embeds this widget
// supplies its own system prompt / context server-side; none of that lives here.
const SYSTEM_PROMPT =
  'You are a helpful, concise AI assistant. Use GitHub-flavored markdown when it improves clarity.'

// Keep the last N turns for context, mirroring a typical chat backend.
function toMessages(body: ChatBody) {
  const history = (body.conversation ?? []).slice(-10).map((m) => ({
    role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
    content: m.content,
  }))
  return [...history, { role: 'user' as const, content: body.message }]
}

// The SDK is imported lazily so mock mode never loads it (smaller cold starts,
// no dependency on the key being present).
async function createClient() {
  const { default: Anthropic } = await import('@anthropic-ai/sdk')
  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
}

export async function realChat(body: ChatBody, maxTokens: number): Promise<ChatResult> {
  const client = await createClient()
  const msg = await client.messages.create({
    model: AI_MODEL,
    max_tokens: maxTokens,
    system: SYSTEM_PROMPT,
    messages: toMessages(body),
  })
  const text = msg.content.map((block) => (block.type === 'text' ? block.text : '')).join('')
  return {
    response: text,
    model: msg.model,
    stop_reason: msg.stop_reason ?? 'end_turn',
    usage: { input_tokens: msg.usage.input_tokens, output_tokens: msg.usage.output_tokens },
    context_used: {},
  }
}

export async function realStream(
  body: ChatBody,
  maxTokens: number,
  sink: StreamSink,
  signal?: AbortSignal,
): Promise<void> {
  const client = await createClient()
  const stream = client.messages.stream(
    { model: AI_MODEL, max_tokens: maxTokens, system: SYSTEM_PROMPT, messages: toMessages(body) },
    { signal },
  )
  stream.on('text', (delta: string) => sink.delta(delta))
  const final = await stream.finalMessage()
  sink.done({
    model: final.model,
    stop_reason: final.stop_reason ?? 'end_turn',
    usage: { input_tokens: final.usage.input_tokens, output_tokens: final.usage.output_tokens },
  })
}
