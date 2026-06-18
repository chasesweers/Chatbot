/**
 * Button — generic button primitive.
 *
 * Variants:
 *   - primary  → accent fill, on-accent text. The dominant action on a surface.
 *   - ghost    → subtle fill, secondary text, hairline border. Default.
 *   - danger   → error fill, on-accent text. Destructive / stop actions.
 *
 * Sizes:
 *   - sm   → compact toolbar/header use
 *   - md   → default
 *   - icon → 32x32 square; pair with the `icon` prop and an `aria-label`.
 *
 * Token-driven (no hardcoded colors), flat at rest, native
 * `<button type="button">` to avoid accidental form submission.
 */
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'

export type ButtonVariant = 'primary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'icon'

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Optional leading icon. Rendered before children. */
  icon?: ReactNode
  /** Visible label / content. */
  children?: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'ghost',
    size = 'md',
    icon,
    children,
    type = 'button',
    style,
    disabled,
    ...rest
  },
  ref,
) {
  const sizing: React.CSSProperties = (() => {
    if (size === 'icon') return { width: 32, height: 32, padding: 0, fontSize: 13, borderRadius: 6 }
    if (size === 'sm') return { padding: '6px 12px', fontSize: 11 }
    return { padding: '8px 14px', fontSize: 13 }
  })()

  const variantStyle: React.CSSProperties = (() => {
    switch (variant) {
      case 'primary':
        return {
          background: 'var(--color-accent)',
          color: 'var(--text-on-accent)',
          border: 'none',
          fontWeight: 600,
        }
      case 'danger':
        return {
          background: 'var(--color-status-error)',
          color: 'var(--text-on-accent)',
          border: 'none',
          fontWeight: 600,
        }
      case 'ghost':
      default:
        return {
          background: 'var(--surface-bg-alt)',
          color: 'var(--text-secondary)',
          border: '1px solid var(--border-color)',
          fontWeight: 500,
        }
    }
  })()

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      {...rest}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        gap: 6, borderRadius: 8,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        fontFamily: 'var(--font-sans)', lineHeight: 1.4,
        transition: 'background 150ms ease, color 150ms ease, border-color 150ms ease, opacity 150ms ease',
        ...sizing,
        ...variantStyle,
        ...style,
      }}
    >
      {icon && <span style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>{icon}</span>}
      {children}
    </button>
  )
})
