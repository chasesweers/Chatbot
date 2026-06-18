import { useEffect, useRef } from 'react'
import { Send, Square } from 'lucide-react'
import { useChatContext } from '../ChatProvider'
import { Button } from './shared/Button'

const MAX_HEIGHT = 120

export function Composer() {
  const { input, setInput, send, stop, loading, status } = useChatContext()
  const taRef = useRef<HTMLTextAreaElement>(null)
  const disabled = status !== 'available'

  // Auto-grow the textarea with content, capped at MAX_HEIGHT.
  useEffect(() => {
    const ta = taRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = `${Math.min(ta.scrollHeight, MAX_HEIGHT)}px`
  }, [input])

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <div
      style={{
        display: 'flex',
        gap: 8,
        alignItems: 'flex-end',
        padding: '10px 12px',
        borderTop: '1px solid var(--border-color)',
        background: 'var(--surface-bg-alt)',
        flexShrink: 0,
      }}
    >
      <textarea
        ref={taRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={onKeyDown}
        rows={1}
        disabled={disabled || loading}
        placeholder={disabled ? 'Assistant unavailable' : 'Type a message…'}
        aria-label="Message input"
        style={{
          flex: 1,
          resize: 'none',
          maxHeight: MAX_HEIGHT,
          minHeight: 38,
          padding: '9px 12px',
          background: 'var(--surface-bg)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-color)',
          borderRadius: 10,
          fontSize: 13,
          fontFamily: 'var(--font-sans)',
          lineHeight: 1.5,
          outline: 'none',
          opacity: disabled ? 0.6 : 1,
        }}
      />
      {loading ? (
        <Button variant="danger" size="icon" onClick={stop} aria-label="Stop response" icon={<Square size={15} aria-hidden="true" />} />
      ) : (
        <Button
          variant="primary"
          size="icon"
          onClick={() => send()}
          disabled={disabled || !input.trim()}
          aria-label="Send message"
          icon={<Send size={16} aria-hidden="true" />}
        />
      )}
    </div>
  )
}
