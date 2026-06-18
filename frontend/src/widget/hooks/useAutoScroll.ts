import { useCallback, useEffect, useRef, useState } from 'react'

const THRESHOLD_PX = 80

/**
 * Auto-scrolls a container to the bottom as `dep` changes, but pauses when the
 * user scrolls up so a streaming reply doesn't yank them back down. Returns the
 * container ref, the paused flag, and a manual scroll-to-bottom action.
 */
export function useAutoScroll(dep: unknown) {
  const ref = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onScroll = () => {
      const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
      setPaused(distanceFromBottom > THRESHOLD_PX)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (paused) return
    const el = ref.current
    if (el) el.scrollTop = el.scrollHeight
  }, [dep, paused])

  const scrollToBottom = useCallback(() => {
    const el = ref.current
    if (el) el.scrollTop = el.scrollHeight
    setPaused(false)
  }, [])

  return { ref, paused, scrollToBottom }
}
