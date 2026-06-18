import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ChatWidget } from '../index'

const ok = (data: unknown) => ({ ok: true, status: 200, json: async () => data })
const REPLY = '**Hello from the assistant!**'

function installFetch() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input?: unknown) => {
      const u = typeof input === 'string' ? input : String(input)
      if (u.includes('/health')) return ok({ status: 'available', model: 'test-model', provider: 'mock' })
      if (u.includes('/chat')) {
        return ok({ response: REPLY, model: 'test-model', stop_reason: 'end_turn', usage: { input_tokens: 1, output_tokens: 2 } })
      }
      throw new Error(`unexpected request: ${u}`)
    }),
  )
}

const userBubbleText = () => document.querySelector('[data-role="user"]')?.textContent ?? ''

describe('ChatWidget', () => {
  beforeEach(() => installFetch())
  afterEach(() => vi.unstubAllGlobals())

  it('opens, sends a message, and renders the reply', async () => {
    render(<ChatWidget config={{ stream: false }} />)

    fireEvent.click(screen.getByRole('button', { name: 'Open chat assistant' }))
    const input = await screen.findByLabelText('Message input')
    await waitFor(() => expect(input).not.toBeDisabled())

    fireEvent.change(input, { target: { value: 'hi there' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }))

    await waitFor(() => expect(userBubbleText()).toContain('hi there'))
    expect(await screen.findByText('Hello from the assistant!')).toBeInTheDocument()
  })

  it('closes from the header close button', async () => {
    render(<ChatWidget />)
    fireEvent.click(screen.getByRole('button', { name: 'Open chat assistant' }))
    fireEvent.click(screen.getByRole('button', { name: 'Close chat' }))
    expect(await screen.findByRole('button', { name: 'Open chat assistant' })).toBeInTheDocument()
  })

  it('sends a suggested prompt from the empty state', async () => {
    render(<ChatWidget config={{ stream: false, suggestedPrompts: ['First prompt'] }} />)

    fireEvent.click(screen.getByRole('button', { name: 'Open chat assistant' }))
    const prompt = await screen.findByRole('button', { name: 'First prompt' })
    await waitFor(() => expect(prompt).not.toBeDisabled())
    fireEvent.click(prompt)

    await waitFor(() => expect(userBubbleText()).toContain('First prompt'))
    expect(await screen.findByText('Hello from the assistant!')).toBeInTheDocument()
  })
})
