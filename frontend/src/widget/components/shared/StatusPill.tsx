/**
 * StatusPill — small semantic pill for status / state labels.
 *
 * Tones:
 *   - neutral  → muted text on a subtle fill (default)
 *   - success  → green
 *   - warning  → amber
 *   - error    → red
 *   - info     → accent (indigo)
 *   - indigo   → secondary badge hue
 *
 * Modifiers:
 *   - dot      → leading colored dot (matches the tone)
 *   - numeric  → monospaced tabular figures
 *   - label    → 9px UPPERCASE +0.12em tracking (compact status labels)
 */
import type { ReactNode } from 'react'

export type StatusTone = 'neutral' | 'success' | 'warning' | 'error' | 'info' | 'indigo'

export interface StatusPillProps {
  tone?: StatusTone
  /** Render the leading status dot. Defaults to false. */
  dot?: boolean
  /** Apply mono tabular numerals. */
  numeric?: boolean
  /** Force 9px label treatment (UPPERCASE + tracking + 700). */
  label?: boolean
  /** Optional aria-label override (the visible text is used when omitted). */
  ariaLabel?: string
  children: ReactNode
}

const TONE_VARS: Record<StatusTone, { fg: string; bg: string }> = {
  neutral: { fg: 'var(--text-secondary)', bg: 'var(--surface-bg-alt)' },
  success: { fg: 'var(--color-status-success)', bg: 'var(--color-score-high-bg)' },
  warning: { fg: 'var(--color-status-warning)', bg: 'var(--color-status-warning-bg)' },
  error:   { fg: 'var(--color-status-error)', bg: 'var(--color-status-error-bg)' },
  info:    { fg: 'var(--color-accent)', bg: 'var(--color-accent-bg)' },
  indigo:  { fg: 'var(--color-badge-indigo)', bg: 'var(--color-badge-indigo-bg)' },
}

export function StatusPill({ tone = 'neutral', dot = false, numeric = false, label = false, ariaLabel, children }: StatusPillProps) {
  const { fg, bg } = TONE_VARS[tone]
  const labelStyle: React.CSSProperties = label
    ? { fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em' }
    : { fontSize: 11 }

  return (
    <span
      aria-label={ariaLabel}
      className={numeric ? 'numeric' : undefined}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: label ? '3px 8px' : '3px 9px',
        borderRadius: tone === 'neutral' ? 6 : 5,
        background: bg, color: fg,
        border: tone === 'neutral' ? '1px solid var(--border-color)' : 'none',
        fontFamily: numeric ? 'var(--font-mono)' : 'var(--font-sans)',
        ...labelStyle,
      }}
    >
      {dot && (
        <span aria-hidden="true" style={{
          width: 6, height: 6, borderRadius: '50%', background: fg, flexShrink: 0,
        }} />
      )}
      {children}
    </span>
  )
}
