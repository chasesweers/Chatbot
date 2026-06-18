import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { AI_MODE, PORT } from './config'
import { HttpError, getHealth, runChat, streamChat } from './handler'

const app = express()
app.use(express.json({ limit: '1mb' }))

app.get('/api/v1/ai/health', (_req, res) => {
  res.json(getHealth())
})

app.post('/api/v1/ai/chat', async (req, res) => {
  const wantsStream =
    req.query.stream === '1' || (req.headers.accept ?? '').includes('text/event-stream')

  if (wantsStream) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    })
    const send = (event: string, data: unknown) => {
      if (res.writableEnded) return
      res.write(`event: ${event}\n`)
      res.write(`data: ${JSON.stringify(data)}\n\n`)
    }
    // Abort the upstream request only if the client disconnects mid-stream.
    // In modern Node the request's own 'close' fires once the request BODY is
    // read (not when the socket closes), so we watch the RESPONSE and abort
    // only when it closes before we finished writing it.
    const controller = new AbortController()
    res.on('close', () => {
      if (!res.writableEnded) controller.abort()
    })
    try {
      await streamChat(
        req.body,
        {
          delta: (text) => send('delta', { text }),
          done: (meta) => send('done', meta),
          error: (detail) => send('error', { detail }),
        },
        controller.signal,
      )
    } catch (e) {
      send('error', { detail: e instanceof Error ? e.message : 'stream error' })
    } finally {
      if (!res.writableEnded) res.end()
    }
    return
  }

  try {
    res.json(await runChat(req.body))
  } catch (e) {
    if (e instanceof HttpError) res.status(e.status).json({ detail: e.detail })
    else res.status(500).json({ detail: e instanceof Error ? e.message : 'chat error' })
  }
})

// Self-host convenience: serve the built frontend when it exists, so a single
// `npm run build && npm run start` runs the whole app from one process.
const here = path.dirname(fileURLToPath(import.meta.url))
const dist = path.resolve(here, '../../frontend/dist')
if (fs.existsSync(dist)) {
  app.use(express.static(dist))
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')))
}

app.listen(PORT, () => {
  console.log(`[chat-proxy] AI_MODE=${AI_MODE} listening on http://localhost:${PORT}`)
})
