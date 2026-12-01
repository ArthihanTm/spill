import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DialogBox } from './DialogBox'

describe('DialogBox', () => {
  it('shows the speaker name in capitals', () => {
    render(<DialogBox speaker="Mrs. Oduya" text="Hello." streaming={false} />)
    expect(screen.getByText('MRS. ODUYA')).toBeInTheDocument()
  })

  it('announces the text politely to screen readers', () => {
    const { container } = render(<DialogBox speaker="Hale" text="Doing my rounds." streaming={false} />)
    const text = container.querySelector('.dialog__text')!
    expect(text).toHaveAttribute('aria-live', 'polite')
    expect(text).toHaveTextContent('Doing my rounds.')
  })

  it('marks the text busy while streaming so screen readers wait for the full answer', () => {
    const { container, rerender } = render(<DialogBox speaker="Hale" text="Doing" streaming />)
    const text = container.querySelector('.dialog__text')!
    expect(text).toHaveAttribute('aria-busy', 'true')
    rerender(<DialogBox speaker="Hale" text="Doing my rounds." streaming={false} />)
    expect(text).toHaveAttribute('aria-busy', 'false')
  })

  it('shows a caret only while streaming', () => {
    const { container, rerender } = render(<DialogBox speaker="Hale" text="Doing" streaming />)
    expect(container.querySelector('.dialog__caret')).not.toBeNull()
    rerender(<DialogBox speaker="Hale" text="Doing" streaming={false} />)
    expect(container.querySelector('.dialog__caret')).toBeNull()
  })

  it('scrolls a long answer to its newest line', () => {
    const { container, rerender } = render(<DialogBox speaker="Hale" text="" streaming />)
    const text = container.querySelector<HTMLElement>('.dialog__text')!
    Object.defineProperty(text, 'scrollHeight', { configurable: true, value: 900 })
    rerender(<DialogBox speaker="Hale" text={'word '.repeat(120)} streaming />)
    expect(text.scrollTop).toBe(900)
  })
})
