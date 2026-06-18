import { ArrowDown } from 'lucide-react'
import { Button } from './shared/Button'

/** Floating affordance shown when the user has scrolled up during a reply. */
export function ScrollToBottom({ onClick }: { onClick: () => void }) {
  return (
    <Button
      variant="primary"
      size="icon"
      onClick={onClick}
      aria-label="Scroll to latest message"
      icon={<ArrowDown size={18} aria-hidden="true" />}
      style={{
        position: 'absolute',
        bottom: 12,
        right: 12,
        width: 34,
        height: 34,
        borderRadius: '50%',
        boxShadow: 'var(--shadow-popover)',
        zIndex: 5,
      }}
    />
  )
}
