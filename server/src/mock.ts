import type { ChatResult } from './types'

/**
 * Mock mode — deterministic, markdown-rich replies generated locally so the
 * demo works with zero configuration and no API key. The reply intentionally
 * exercises every markdown feature the renderer supports.
 */

export const MOCK_MODEL = 'mock-echo'

export function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4))
}

export function buildMockReply(message: string): string {
  const quoted = (message.length > 280 ? `${message.slice(0, 280)}…` : message).replace(/\n/g, '\n> ')
  return [
    'Thanks for the message. This is a **mock reply** — the demo runs with no API key, so responses are generated locally to show off the interface.',
    '',
    '> ' + quoted,
    '',
    '### What this demonstrates',
    '- Streaming text, rendered token by token',
    '- Markdown: **bold**, *italics*, and [links](https://github.com)',
    '- Lists, tables, and fenced code blocks',
    '',
    '```ts',
    'function greet(name: string): string {',
    '  return `Hello, ${name}!`',
    '}',
    '```',
    '',
    '| Capability | Supported |',
    '| --- | --- |',
    '| Streaming | Yes |',
    '| Markdown | Yes |',
    '| Light / dark | Yes |',
    '',
    'To get real answers, set `AI_MODE=real` and `ANTHROPIC_API_KEY` on the server.',
  ].join('\n')
}

export function mockChat(message: string): ChatResult {
  const response = buildMockReply(message)
  return {
    response,
    model: MOCK_MODEL,
    stop_reason: 'end_turn',
    usage: { input_tokens: estimateTokens(message), output_tokens: estimateTokens(response) },
    context_used: {},
  }
}

/** Yields the reply in small word/whitespace chunks to simulate token streaming. */
export async function* mockStream(message: string): AsyncGenerator<string> {
  const reply = buildMockReply(message)
  const tokens = reply.match(/\s+|\S+/g) ?? [reply]
  for (const token of tokens) yield token
}
