import { Moon, Sparkles, Sun, X } from 'lucide-react'
import { useChatContext } from '../ChatProvider'
import { useTheme } from '../hooks/useTheme'
import type { AiStatus } from '../types'
import { Button } from './shared/Button'
import { StatusPill, type StatusTone } from './shared/StatusPill'

const STATUS_LABEL: Record<AiStatus, string> = {
  checking: 'Connecting',
  available: 'Online',
  not_configured: 'Not configured',
  offline: 'Offline',
}

const STATUS_TONE: Record<AiStatus, StatusTone> = {
  checking: 'warning',
  available: 'success',
  not_configured: 'error',
  offline: 'neutral',
}

export function PanelHeader() {
  const { config, close, status } = useChatContext()
  const isLight = useTheme()

  const toggleTheme = () => {
    const next = !document.body.classList.contains('light')
    document.body.classList.toggle('light', next)
    localStorage.setItem('chat-theme', next ? 'light' : 'dark')
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '11px 12px',
        borderBottom: '1px solid var(--border-color)',
        background: 'var(--surface-bg-alt)',
        flexShrink: 0,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          display: 'inline-flex',
          width: 30,
          height: 30,
          borderRadius: 9,
          background: 'var(--color-accent-bg)',
          color: 'var(--color-accent)',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Sparkles size={16} />
      </span>
      <div style={{ minWidth: 0 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            lineHeight: 1.2,
            color: 'var(--text-primary)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {config.title}
        </div>
        <div style={{ marginTop: 3 }}>
          <StatusPill tone={STATUS_TONE[status]} dot label>
            {STATUS_LABEL[status]}
          </StatusPill>
        </div>
      </div>
      <span style={{ marginLeft: 'auto', display: 'inline-flex', gap: 4 }}>
        {config.showThemeToggle && (
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
            icon={isLight ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
          />
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={close}
          aria-label="Close chat"
          icon={<X size={16} aria-hidden="true" />}
        />
      </span>
    </div>
  )
}
