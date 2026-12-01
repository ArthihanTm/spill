import { describe, it, expect, vi, afterEach } from 'vitest'
import { resolvePart, partRegistry } from './index'

afterEach(() => vi.restoreAllMocks())

describe('resolvePart', () => {
  it('returns the registered variant', () => {
    expect(resolvePart('hair', 'bob')).toBe(partRegistry.hair.bob)
  })

  it('falls back to the default variant and warns once per unknown id', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(resolvePart('hair', 'typo-a')).toBe(partRegistry.hair.default)
    resolvePart('hair', 'typo-a')
    expect(warn).toHaveBeenCalledTimes(1)
    resolvePart('hair', 'typo-b')
    expect(warn).toHaveBeenCalledTimes(2)
  })

  it('has a default variant for every part kind', () => {
    for (const kind of Object.keys(partRegistry) as (keyof typeof partRegistry)[]) {
      expect(partRegistry[kind].default).toBeTypeOf('function')
    }
  })
})
