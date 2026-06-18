import { afterEach, describe, expect, it, vi } from 'vitest'
import { getHealth, sendChat } from './api'

const ok = (data: unknown) => ({ ok: true, status: 200, json: async () => data })

afterEach(() => vi.unstubAllGlobals())

describe('api', () => {
  it('getHealth parses the health response', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ok({ status: 'available', model: 'm', provider: 'mock' })))
    const health = await getHealth({})
    expect(health.status).toBe('available')
    expect(health.model).toBe('m')
  })

  it('sendChat (non-streaming) returns the contract shape', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        ok({ response: 'hi', model: 'm', stop_reason: 'end_turn', usage: { input_tokens: 1, output_tokens: 2 } }),
      ),
    )
    const result = await sendChat({}, { message: 'yo', conversation: [] }, { stream: false })
    expect(result.response).toBe('hi')
    expect(result.usage.output_tokens).toBe(2)
  })

  it('sendChat surfaces the server error detail', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: false, status: 503, json: async () => ({ detail: 'no key' }) })))
    await expect(sendChat({}, { message: 'yo', conversation: [] }, { stream: false })).rejects.toThrow('no key')
  })

  it('forwards a custom auth header', async () => {
    const fetchMock = vi.fn(async () => ok({ status: 'available', model: 'm', provider: 'mock' }))
    vi.stubGlobal('fetch', fetchMock)
    await getHealth({ getAuthHeader: () => ({ Authorization: 'Bearer test-token' }) })
    const headers = fetchMock.mock.calls[0][1].headers as Record<string, string>
    expect(headers.Authorization).toBe('Bearer test-token')
  })
})
