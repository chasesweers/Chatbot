import type { VercelRequest, VercelResponse } from './_types'
import { HttpError, runChat, streamChat } from '../server/src/handler'
import type { ChatBody } from '../server/src/types'

// Vercel serverless function. The vercel.json rewrite maps the widget's
// /api/v1/ai/chat to this handler. Logic is shared with the Express server via
// ../server/src/handler so the two deploy targets behave identically.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ detail: 'Method not allowed' })
    return
  }

  const wantsStream =
    req.query.stream === '1' || String(req.headers.accept ?? '').includes('text/event-stream')
  const body = req.body as ChatBody

  if (wantsStream) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    })
    const send = (event: string, data: unknown) => {
      if (res.writableEnded) return
      res.write(`event: ${event}\n`)
      res.write(`data: ${JSON.stringify(data)}\n\n`)
    }
    try {
      await streamChat(body, {
        delta: (text) => send('delta', { text }),
        done: (meta) => send('done', meta),
        error: (detail) => send('error', { detail }),
      })
    } catch (e) {
      send('error', { detail: e instanceof Error ? e.message : 'stream error' })
    } finally {
      if (!res.writableEnded) res.end()
    }
    return
  }

  try {
    res.status(200).json(await runChat(body))
  } catch (e) {
    if (e instanceof HttpError) res.status(e.status).json({ detail: e.detail })
    else res.status(500).json({ detail: e instanceof Error ? e.message : 'chat error' })
  }
}
