import { useEffect, useRef } from 'react'
import { useChatContext } from '../ChatProvider'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { PanelHeader } from './PanelHeader'
import { MessageList } from './MessageList'
import { Composer } from './Composer'

const FOCUSABLE = 'button, textarea, input, a[href], [tabindex]:not([tabindex="-1"])'

export function ChatPanel() {
  const { isOpen, close, config } = useChatContext()
  const isMobile = useMediaQuery('(max-width: 639px)')
  const panelRef = useRef<HTMLDivElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)

  // Focus management: while closed the panel is `inert` (unfocusable). On open
  // we remember the opener, then focus the composer; on close we restore focus.
  useEffect(() => {
    const node = panelRef.current
    if (!node) return
    node.toggleAttribute('inert', !isOpen)
    if (isOpen) {
      restoreFocusRef.current = (document.activeElement as HTMLElement) ?? null
      const t = window.setTimeout(() => {
        node.querySelector<HTMLTextAreaElement>('textarea')?.focus()
      }, 80)
      return () => window.clearTimeout(t)
    }
    restoreFocusRef.current?.focus?.()
  }, [isOpen])

  // Esc closes; Tab is trapped within the panel.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      close()
      return
    }
    if (e.key !== 'Tab') return
    const nodes = panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE)
    if (!nodes || nodes.length === 0) return
    const list = Array.from(nodes).filter((el) => !el.hasAttribute('disabled'))
    if (list.length === 0) return
    const first = list[0]
    const last = list[list.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const corner = config.position === 'bottom-left' ? { left: 20 } : { right: 20 }
  const box: React.CSSProperties = isMobile
    ? { inset: 0, width: '100vw', height: '100dvh', borderRadius: 0, border: 'none' }
    : {
        bottom: 88,
        ...corner,
        width: 400,
        height: 'min(640px, calc(100dvh - 120px))',
        borderRadius: 16,
        border: '1px solid var(--border-color)',
      }

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label={config.title || 'AI assistant'}
      onKeyDown={onKeyDown}
      style={{
        position: 'fixed',
        zIndex: 2147483001,
        background: 'var(--card-bg)',
        boxShadow: 'var(--shadow-popover)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        fontFamily: 'var(--font-sans)',
        color: 'var(--text-primary)',
        transformOrigin: isMobile ? 'center' : 'bottom right',
        opacity: isOpen ? 1 : 0,
        transform: isOpen ? 'translateY(0) scale(1)' : 'translateY(8px) scale(0.98)',
        pointerEvents: isOpen ? 'auto' : 'none',
        transition: 'opacity 160ms ease, transform 160ms ease',
        ...box,
      }}
    >
      <style>{PANEL_STYLES}</style>
      <PanelHeader />
      <MessageList />
      <Composer />
    </div>
  )
}

// Markdown + helper styles, scoped by the `.ai-md` / `.chat-sr-only` classes so
// they never leak past the widget.
const PANEL_STYLES = `
  @keyframes chatPulse { 0%, 100% { opacity: 0.5; } 50% { opacity: 1; } }
  .chat-sr-only {
    position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
    overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
  }
  .ai-md { font-size: 13px; line-height: 1.6; }
  .ai-md > *:first-child { margin-top: 0; }
  .ai-md > *:last-child { margin-bottom: 0; }
  .ai-md h1, .ai-md h2, .ai-md h3, .ai-md h4 { font-weight: 700; line-height: 1.3; margin: 12px 0 6px; color: var(--text-primary); }
  .ai-md h1 { font-size: 17px; } .ai-md h2 { font-size: 15px; } .ai-md h3 { font-size: 14px; } .ai-md h4 { font-size: 13px; }
  .ai-md p { margin: 0 0 9px; }
  .ai-md ul, .ai-md ol { margin: 0 0 9px; padding-left: 20px; }
  .ai-md li { margin-bottom: 3px; }
  .ai-md li > p { margin: 0; }
  .ai-md a { color: var(--color-accent); text-decoration: underline; }
  .ai-md strong { font-weight: 700; color: var(--text-primary); }
  .ai-md em { font-style: italic; }
  .ai-md hr { border: 0; border-top: 1px solid var(--border-color); margin: 12px 0; }
  .ai-md blockquote { margin: 0 0 9px; padding: 4px 12px; border-left: 3px solid var(--border-color); color: var(--text-secondary); background: var(--surface-bg); border-radius: 0 6px 6px 0; }
  .ai-md code { font-family: var(--font-mono); font-size: 12px; background: var(--surface-bg); padding: 1px 6px; border-radius: 4px; border: 1px solid var(--border-color-subtle); }
  .ai-md pre { margin: 0 0 9px; padding: 10px 12px; background: var(--surface-bg); border: 1px solid var(--border-color-subtle); border-radius: 8px; overflow-x: auto; }
  .ai-md pre code { background: transparent; border: 0; padding: 0; font-size: 12px; line-height: 1.55; }
  .ai-md table { border-collapse: collapse; margin: 0 0 9px; font-size: 12px; display: block; overflow-x: auto; max-width: 100%; }
  .ai-md th, .ai-md td { padding: 5px 9px; border: 1px solid var(--border-color); text-align: left; vertical-align: top; }
  .ai-md th { background: var(--surface-bg); font-weight: 700; }
`
