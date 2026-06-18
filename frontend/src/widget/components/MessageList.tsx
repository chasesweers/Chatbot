import { Bot } from 'lucide-react'
import { useChatContext } from '../ChatProvider'
import { useAutoScroll } from '../hooks/useAutoScroll'
import { MessageBubble } from './MessageBubble'
import { EmptyState } from './EmptyState'
import { ScrollToBottom } from './ScrollToBottom'

export function MessageList() {
  const { messages, loading } = useChatContext()
  const { ref, paused, scrollToBottom } = useAutoScroll(messages)

  // The trailing empty assistant message is the "awaiting first token" slot —
  // hide it and show the Thinking indicator until content streams in.
  const last = messages[messages.length - 1]
  const awaitingFirstToken = !!last && last.role === 'assistant' && last.content === ''
  const visible = awaitingFirstToken ? messages.slice(0, -1) : messages
  const showEmpty = visible.length === 0 && !loading

  return (
    <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
      <div
        ref={ref}
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
        aria-label="Conversation"
        style={{
          position: 'absolute',
          inset: 0,
          overflowY: 'auto',
          padding: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {showEmpty ? (
          <EmptyState />
        ) : (
          visible.map((m, i) => <MessageBubble key={i} message={m} />)
        )}
        {loading && awaitingFirstToken && (
          <div
            role="status"
            style={{
              alignSelf: 'flex-start',
              background: 'var(--surface-bg-alt)',
              border: '1px solid var(--border-color)',
              borderRadius: '14px 14px 14px 4px',
              padding: '10px 13px',
              fontSize: 13,
              color: 'var(--text-muted)',
            }}
          >
            <Bot size={13} aria-hidden="true" style={{ marginRight: 6, verticalAlign: 'middle' }} />
            <span style={{ animation: 'chatPulse 1.5s ease-in-out infinite' }}>Thinking…</span>
          </div>
        )}
      </div>
      {paused && <ScrollToBottom onClick={scrollToBottom} />}
    </div>
  )
}
