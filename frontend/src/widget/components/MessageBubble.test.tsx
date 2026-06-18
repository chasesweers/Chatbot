import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MessageBubble } from './MessageBubble'
import { ERROR_PREFIX } from '../hooks/useChat'

describe('MessageBubble', () => {
  it('renders a user message verbatim', () => {
    render(<MessageBubble message={{ role: 'user', content: 'hello world' }} />)
    expect(document.querySelector('[data-role="user"]')?.textContent).toContain('hello world')
  })

  it('renders assistant markdown as formatted HTML', () => {
    render(<MessageBubble message={{ role: 'assistant', content: '**bold text**' }} />)
    expect(screen.getByText('bold text').tagName).toBe('STRONG')
  })

  it('renders an error sentinel as an alert', () => {
    render(<MessageBubble message={{ role: 'assistant', content: `${ERROR_PREFIX}Something failed` }} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Something failed')
  })
})
