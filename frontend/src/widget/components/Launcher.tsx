import { MessageSquare, X } from 'lucide-react'
import { useChatContext } from '../ChatProvider'
import { useMediaQuery } from '../hooks/useMediaQuery'

/**
 * Launcher — the floating bubble that opens the panel. Stays mounted so focus
 * can return to it on close. On desktop it toggles to an X (the panel opens
 * above it); on mobile it hides while the full-screen panel is open.
 */
export function Launcher() {
  const { isOpen, toggle, unread, config } = useChatContext()
  const isMobile = useMediaQuery('(max-width: 639px)')
  const hidden = isOpen && isMobile
  const corner = config.position === 'bottom-left' ? { left: 20 } : { right: 20 }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isOpen ? 'Close chat assistant' : 'Open chat assistant'}
      aria-expanded={isOpen}
      style={{
        position: 'fixed',
        bottom: 20,
        ...corner,
        zIndex: 2147483000,
        width: 56,
        height: 56,
        borderRadius: '50%',
        background: 'var(--color-accent)',
        color: 'var(--text-on-accent)',
        border: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: 'var(--shadow-popover)',
        opacity: hidden ? 0 : 1,
        pointerEvents: hidden ? 'none' : 'auto',
        transition: 'transform 160ms ease, opacity 160ms ease',
      }}
    >
      {isOpen ? <X size={24} aria-hidden="true" /> : <MessageSquare size={24} aria-hidden="true" />}
      {unread && !isOpen && (
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            width: 12,
            height: 12,
            borderRadius: '50%',
            background: 'var(--color-status-error)',
            border: '2px solid var(--color-accent)',
          }}
        />
      )}
    </button>
  )
}
