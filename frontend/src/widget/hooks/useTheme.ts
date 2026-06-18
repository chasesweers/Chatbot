/**
 * useTheme — tracks the `body.light` class so theme-aware components
 * re-render on a theme toggle. Returns true when in light mode.
 *
 * The widget itself never branches on this value (its colors come from CSS
 * custom properties that swap automatically); the hook exists purely for the
 * re-render side effect when the palette changes underneath it.
 */
import { useEffect, useState } from 'react'

export function useTheme(): boolean {
  const [isLight, setIsLight] = useState(() => document.body.classList.contains('light'))

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsLight(document.body.classList.contains('light'))
    })
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  return isLight
}
