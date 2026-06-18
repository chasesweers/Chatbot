import {
  ArrowDownRight,
  Code2,
  ExternalLink,
  KeyRound,
  Accessibility,
  Palette,
  Radio,
  Puzzle,
} from 'lucide-react'
import { ChatWidget } from './widget'

const REPO_URL = 'https://github.com/chasesweers/Chatbot'

const FEATURES = [
  { Icon: Radio, title: 'Streaming replies', body: 'Tokens render as they arrive over Server-Sent Events, with a graceful non-streaming fallback.' },
  { Icon: Code2, title: 'Markdown + GFM', body: 'Headings, lists, tables, and fenced code blocks render cleanly, with copy-to-clipboard on every answer.' },
  { Icon: Palette, title: 'Light & dark', body: 'Theme-aware via CSS custom properties. Flip it in the panel header; the whole widget follows.' },
  { Icon: KeyRound, title: 'Keyless by default', body: 'Runs in mock mode with zero setup. Add an Anthropic key on the server to talk to real Claude.' },
  { Icon: Accessibility, title: 'Accessible', body: 'Dialog semantics, a focus trap, Escape-to-close, and an ARIA live region for incoming messages.' },
  { Icon: Puzzle, title: 'Portable', body: 'The whole widget is one folder with a tiny config surface, so it drops into another app intact.' },
]

export function DemoApp() {
  return (
    <div style={{ minHeight: '100dvh', background: 'var(--surface-bg)' }}>
      <header
        style={{
          maxWidth: 920,
          margin: '0 auto',
          padding: '20px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 15 }}>
          <span
            aria-hidden="true"
            style={{
              display: 'inline-flex',
              width: 30,
              height: 30,
              borderRadius: 9,
              background: 'var(--color-accent)',
              color: 'var(--text-on-accent)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Radio size={16} />
          </span>
          Chat Widget
        </div>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            fontSize: 13,
            color: 'var(--text-secondary)',
            textDecoration: 'none',
            border: '1px solid var(--border-color)',
            background: 'var(--surface-bg-alt)',
            padding: '7px 12px',
            borderRadius: 9,
          }}
        >
          <ExternalLink size={15} aria-hidden="true" /> View source
        </a>
      </header>

      <main style={{ maxWidth: 920, margin: '0 auto', padding: '24px 24px 80px' }}>
        <section style={{ padding: '40px 0 28px' }}>
          <span
            style={{
              display: 'inline-block',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'var(--color-accent)',
              background: 'var(--color-accent-bg)',
              padding: '5px 10px',
              borderRadius: 999,
              marginBottom: 18,
            }}
          >
            React · TypeScript · Vite
          </span>
          <h1 style={{ fontSize: 40, lineHeight: 1.1, letterSpacing: -1, margin: 0, fontWeight: 800, color: 'var(--text-primary)' }}>
            An AI chat widget you can drop into any app.
          </h1>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--text-secondary)', maxWidth: 620, marginTop: 16 }}>
            A polished, self-contained floating chat panel: streaming responses, markdown, light and dark
            themes, and full keyboard accessibility. It runs out of the box with canned replies, or connects
            to Claude through a small server-side proxy so your API key never reaches the browser.
          </p>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 24,
              fontSize: 14,
              fontWeight: 600,
              color: 'var(--text-primary)',
            }}
          >
            <ArrowDownRight size={18} aria-hidden="true" color="var(--color-accent)" />
            Try it — the launcher is in the bottom-right corner.
          </div>
        </section>

        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 14,
            marginTop: 12,
          }}
        >
          {FEATURES.map(({ Icon, title, body }) => (
            <div
              key={title}
              style={{
                background: 'var(--card-bg)',
                border: '1px solid var(--border-color)',
                borderRadius: 14,
                padding: 18,
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  display: 'inline-flex',
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  background: 'var(--color-accent-bg)',
                  color: 'var(--color-accent)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 12,
                }}
              >
                <Icon size={18} />
              </span>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>{title}</div>
              <div style={{ fontSize: 13, lineHeight: 1.55, color: 'var(--text-secondary)' }}>{body}</div>
            </div>
          ))}
        </section>

        <section
          style={{
            marginTop: 32,
            background: 'var(--card-bg)',
            border: '1px solid var(--border-color)',
            borderRadius: 14,
            padding: 22,
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
            How it stays secure
          </div>
          <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--text-secondary)', margin: 0 }}>
            The browser talks only to a thin proxy at <code style={codeStyle}>/api/v1/ai/*</code>. The proxy holds the
            API key in a server-side environment variable and forwards requests to the model. The key is never sent to
            the client, logged, or committed. This demo is deployed in mock mode, so it answers instantly with no key
            and no cost.
          </p>
        </section>
      </main>

      <ChatWidget
        config={{
          title: 'AI Assistant',
          suggestedPrompts: [
            'What can this widget do?',
            'Show me a markdown table',
            'Write a haiku about clean code',
            'Explain streaming responses',
          ],
        }}
      />
    </div>
  )
}

const codeStyle: React.CSSProperties = {
  fontFamily: 'var(--font-mono)',
  fontSize: 12,
  background: 'var(--surface-bg-alt)',
  border: '1px solid var(--border-color-subtle)',
  borderRadius: 4,
  padding: '1px 6px',
}
