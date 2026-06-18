# AI Chat Widget

A polished, embeddable AI chat widget for the web: a floating launcher that expands into a streaming chat panel. It runs **with zero configuration** (canned replies in mock mode) and optionally connects to **Claude** through a small server-side proxy — so an API key never reaches the browser.

![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18-149ECA.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6.svg)
![Vite](https://img.shields.io/badge/Vite-6-646CFF.svg)

> **Live demo:** _add your Vercel URL here after deploying_ · runs in mock mode (no key, no cost).

<p align="center">
  <img src="docs/screenshot-dark.png" alt="Chat widget, dark theme" width="49%" />
  <img src="docs/screenshot-light.png" alt="Chat widget, light theme" width="49%" />
</p>

## Features

- **Streaming replies** — tokens render as they arrive over Server-Sent Events, with a graceful non-streaming fallback.
- **Markdown + GFM** — headings, lists, tables, and fenced code blocks, with copy-to-clipboard on every answer.
- **Light & dark** — theme-aware via CSS custom properties; flip it in the panel header.
- **Keyless by default** — mock mode generates rich replies locally so the demo works with no setup.
- **Real Claude, safely** — opt in with an API key that lives only on the server.
- **Accessible** — dialog semantics, a focus trap, `Esc` to close, and an ARIA live region for incoming messages.
- **Responsive** — a floating panel on desktop, full-screen on phones.
- **Portable** — the entire widget is one folder (`frontend/src/widget`) with a small config surface, so it drops into another app intact.

## Quickstart (no API key)

```bash
npm install
npm run dev
```

Open **http://localhost:5174** and click the launcher in the bottom-right corner. This starts the Vite app and the proxy together; the proxy runs in mock mode, so replies are generated locally.

## Connect real Claude

The browser only ever talks to the proxy. To have the proxy call Anthropic:

```bash
cp server/.env.example server/.env
# then edit server/.env:
#   AI_MODE=real
#   ANTHROPIC_API_KEY=sk-ant-...
npm run dev
```

The key is read from a server-side environment variable only — it is never sent to the browser, logged, or committed (`.env` is gitignored).

## How it works

```mermaid
flowchart LR
  B["Browser<br/>(chat widget)"] -->|"POST /api/v1/ai/chat"| P["Node proxy<br/>(server/)"]
  P -->|"AI_MODE=real + key"| C["Anthropic API"]
  P -. "AI_MODE=mock (default)" .-> B
```

The widget calls two endpoints, which any compatible backend can serve:

| Endpoint | Purpose |
| --- | --- |
| `GET /api/v1/ai/health` | Reports `available` / `not_configured` + the model name. |
| `POST /api/v1/ai/chat` | `{ message, conversation }` → `{ response, model, stop_reason, usage }`. Add `?stream=1` for an SSE stream (`delta` / `done` / `error` events). |

## Embed it in your own app

The widget is self-contained. Copy `frontend/src/widget/` into your app and render it once near the root:

```tsx
import { ChatWidget } from './widget'

export function App() {
  return (
    <>
      {/* your app */}
      <ChatWidget config={{ title: 'Support', stream: true }} />
    </>
  )
}
```

Everything is configured through one optional `config` prop:

| Option | Default | Description |
| --- | --- | --- |
| `title` | `'AI Assistant'` | Panel header title. |
| `stream` | `true` | Use SSE streaming (falls back to a single response). |
| `suggestedPrompts` | sample prompts | Prompts shown in the empty state. |
| `showThemeToggle` | `true` | Show the light/dark toggle (hide it if the host owns the theme). |
| `position` | `'bottom-right'` | Launcher corner (`'bottom-right'` or `'bottom-left'`). |
| `apiBaseUrl` | `''` | Base URL for the API (same-origin by default). |
| `getAuthHeader` | — | Returns extra request headers, e.g. an `Authorization` bearer. |

The design tokens it consumes (`--color-accent`, `--surface-bg`, `--text-primary`, …) are declared in `frontend/index.html`. A host app that already defines those names gets its own palette for free.

## Project structure

```
Chatbot/
├── api/                       # Vercel serverless adapters (thin) over server/src/handler
├── frontend/                  # React 18 + TypeScript + Vite
│   ├── index.html             # design tokens (CSS custom properties)
│   └── src/
│       ├── DemoApp.tsx         # the demo landing page
│       └── widget/             # ← the portable widget (copy this folder)
│           ├── ChatWidget.tsx  # entry point: launcher + panel + provider
│           ├── components/      # Launcher, ChatPanel, MessageList, Composer, …
│           ├── hooks/           # useChat, useAutoScroll, useTheme, useMediaQuery
│           └── lib/             # api.ts (SSE + JSON), markdown.tsx
└── server/                    # Node + Express proxy (mock or real Claude)
    └── src/                    # handler.ts, mock.ts, anthropic.ts, index.ts
```

## Deploy

**Vercel** (static app + serverless functions):

```bash
vercel
```

`vercel.json` builds the frontend and serves `/api/v1/ai/*` from the functions in `api/`. The demo deploys in mock mode; to use real Claude, set `AI_MODE=real` and `ANTHROPIC_API_KEY` as project environment variables.

**Self-host** (single Node process serves the built app + API):

```bash
npm run build
npm run start   # serves frontend/dist and /api/v1/ai/* on $PORT (default 8787)
```

## Testing

```bash
npm test            # Vitest unit + integration (widget, API client, message rendering)
npm run test:e2e    # Playwright end-to-end (run `npx playwright install chromium` first)
```

## License

MIT © Chase Sweers
