import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { Puppet } from './Puppet'
import type { CharacterLook } from './types'

const look: CharacterLook = {
  body: 'coat',
  head: 'long',
  hair: 'bob',
  eyes: 'round',
  jaw: 'narrow',
  accessories: ['earring'],
  colors: { skin: '#E8B98F', hair: '#2E2A28', clothes: '#6B3D5A', accent: '#D4A72C' },
}

describe('Puppet', () => {
  it('renders an svg on the shared 200x240 grid with state and expression', () => {
    const { container } = render(<Puppet look={look} expression="nervous" state="talking" blinking={false} />)
    const svg = container.querySelector('svg.puppet')!
    expect(svg).toHaveAttribute('viewBox', '0 0 200 240')
    expect(svg).toHaveAttribute('data-state', 'talking')
    expect(svg).toHaveAttribute('data-expression', 'nervous')
  })

  it('passes the look colors as CSS variables', () => {
    const { container } = render(<Puppet look={look} expression="neutral" state="idle" blinking={false} />)
    const style = container.querySelector<SVGElement>('svg.puppet')!.style
    expect(style.getPropertyValue('--skin')).toBe('#E8B98F')
    expect(style.getPropertyValue('--hair')).toBe('#2E2A28')
    expect(style.getPropertyValue('--clothes')).toBe('#6B3D5A')
    expect(style.getPropertyValue('--accent')).toBe('#D4A72C')
  })

  it('has a jaw, a sweat drop and a bang mark', () => {
    const { container } = render(<Puppet look={look} expression="neutral" state="idle" blinking={false} />)
    expect(container.querySelector('.puppet__jaw')).not.toBeNull()
    expect(container.querySelector('.puppet__sweat')).not.toBeNull()
    expect(container.querySelector('.puppet__bang')).not.toBeNull()
  })

  it('renders with an unknown part id instead of crashing', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { container } = render(
      <Puppet look={{ ...look, hair: 'no-such-hair' }} expression="neutral" state="idle" blinking={false} />,
    )
    expect(container.querySelector('svg.puppet')).not.toBeNull()
  })
})
