import { Sparkles, WifiOff } from 'lucide-react'
import { useChatContext } from '../ChatProvider'

/** Shown when there are no messages: suggested prompts, or a status note. */
export function EmptyState() {
  const { config, send, status } = useChatContext()

  if (status === 'not_configured' || status === 'offline') {
    const offline = status === 'offline'
    return (
      <div style={wrap}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10, color: 'var(--color-status-offline)' }}>
          <WifiOff size={26} aria-hidden="true" />
        </div>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>
          {offline ? 'Service offline' : 'AI is not configured'}
        </div>
        <div style={{ fontSize: 12, marginTop: 6, lineHeight: 1.6 }}>
          {offline
            ? 'Could not reach the chat server. Make sure the proxy is running.'
            : 'Set ANTHROPIC_API_KEY and AI_MODE=real on the server to enable live replies, or run in mock mode.'}
        </div>
      </div>
    )
  }

  const prompts = config.suggestedPrompts ?? []
  return (
    <div style={wrap}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10, opacity: 0.5 }}>
        <Sparkles size={28} aria-hidden="true" />
      </div>
      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)' }}>How can I help?</div>
      <div style={{ fontSize: 12, marginTop: 4, marginBottom: 14 }}>Ask anything, or try a prompt:</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {prompts.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => send(p)}
            disabled={status !== 'available'}
            style={{
              textAlign: 'left',
              fontSize: 13,
              color: 'var(--text-primary)',
              background: 'var(--surface-bg-alt)',
              border: '1px solid var(--border-color)',
              borderRadius: 10,
              padding: '9px 12px',
              cursor: status === 'available' ? 'pointer' : 'not-allowed',
              fontFamily: 'var(--font-sans)',
            }}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  )
}

const wrap: React.CSSProperties = {
  margin: 'auto',
  textAlign: 'center',
  padding: '24px 16px',
  color: 'var(--text-muted)',
  maxWidth: 320,
}
