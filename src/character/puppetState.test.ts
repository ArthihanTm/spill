import { describe, it, expect } from 'vitest'
import { toPuppetState } from './puppetState'

describe('toPuppetState', () => {
  it('shock wins over every phase', () => {
    expect(toPuppetState('talking', true)).toBe('shock')
  })
  it('maps thinking and talking through', () => {
    expect(toPuppetState('thinking', false)).toBe('thinking')
    expect(toPuppetState('talking', false)).toBe('talking')
  })
  it('is idle when nothing streams', () => {
    expect(toPuppetState('done', false)).toBe('idle')
    expect(toPuppetState('idle', false)).toBe('idle')
  })
})
