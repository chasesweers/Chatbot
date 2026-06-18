import { useState } from 'react'
import { AlertTriangle, Check, Copy } from 'lucide-react'
import type { Message } from '../types'
import { ERROR_PREFIX } from '../hooks/useChat'
import { Markdown } from '../lib/markdown'
import { Button } from './shared/Button'

const userBubble: React.CSSProperties = {
  alignSelf: 'flex-end',
  background: 'var(--color-accent)',
  color: 'var(--text-on-accent)',
  padding: '9px 13px',
  borderRadius: '14px 14px 4px 14px',
  maxWidth: '82%',
  fontSize: 13,
  lineHeight: 1.55,
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
}

const aiBubble: React.CSSProperties = {
  alignSelf: 'flex-start',
  background: 'var(--surface-bg-alt)',
  border: '1px solid var(--border-color)',
  color: 'var(--text-primary)',
  padding: '10px 13px',
  borderRadius: '14px 14px 14px 4px',
  maxWidth: '88%',
  fontSize: 13,
  lineHeight: 1.6,
}

export function MessageBubble({ message }: { message: Message }) {
  const [copied, setCopied] = useState(false)
  const isUser = message.role === 'user'
  const isError = !isUser && message.content.startsWith(ERROR_PREFIX)

  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(message.content)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard can be blocked by document policy; the user can still
      // select the text manually, so failing silently is the right call.
    }
  }

  if (isUser) {
    return (
      <div data-role="user" style={userBubble}>
        <span className="chat-sr-only">You said: </span>
        {message.content}
      </div>
    )
  }

  if (isError) {
    return (
      <div data-role="error" role="alert" style={aiBubble}>
        <div style={{ display: 'inline-flex', alignItems: 'flex-start', gap: 8, color: 'var(--color-status-error)' }}>
          <AlertTriangle size={14} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{message.content.slice(ERROR_PREFIX.length)}</span>
        </div>
      </div>
    )
  }

  return (
    <div data-role="assistant" style={aiBubble}>
      <span className="chat-sr-only">Assistant said: </span>
      <Markdown>{message.content}</Markdown>
      <div style={{ marginTop: 6, display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="ghost"
          size="icon"
          onClick={copy}
          aria-label={copied ? 'Copied' : 'Copy message'}
          title={copied ? 'Copied' : 'Copy message'}
          icon={copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
        />
      </div>
    </div>
  )
}
