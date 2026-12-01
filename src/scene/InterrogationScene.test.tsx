import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render } from '@testing-library/react'
import { InterrogationScene } from './InterrogationScene'
import { AmbientProvider } from './ambient'
import { tableTime } from './tableTime'
import { stubReducedMotion } from '../test/matchMedia'
import type { CharacterLook } from '../character/types'

const look: CharacterLook = {
  body: 'coat',
  head: 'default',
  hair: 'bob',
  eyes: 'default',
  jaw: 'default',
  accessories: [],
  colors: { skin: '#E8B98F', hair: '#2E2A28', clothes: '#6B3D5A', accent: '#D4A72C' },
}

const scene = () =>
  render(
    <AmbientProvider>
      <InterrogationScene look={look} expression="neutral" state="idle" blinking={false} table={tableTime(0)} />
    </AmbientProvider>,
  ).container

beforeEach(() => {
  localStorage.clear()
  stubReducedMotion(false)
})
afterEach(() => vi.unstubAllGlobals())

describe('InterrogationScene', () => {
  it('stacks wall window, lamp, puppet, ashtray and coffee in one stage', () => {
    const c = scene()
    for (const sel of ['.scene__window', '.scene__lamp', '.puppet', '.ashtray', '.coffee']) {
      expect(c.querySelectorAll(sel), sel).toHaveLength(1)
    }
  })

  it('marks the stage no-ambient only when ambient effects are off', () => {
    expect(scene().querySelector('.scene')).not.toHaveClass('no-ambient')
    localStorage.setItem('spill.ambient', 'false')
    expect(scene().querySelector('.scene')).toHaveClass('no-ambient')
  })
})
