import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import type { ReactNode } from 'react'
import { AmbientProvider, useAmbient } from './ambient'
import { stubReducedMotion } from '../test/matchMedia'

const wrapper = ({ children }: { children: ReactNode }) => <AmbientProvider>{children}</AmbientProvider>

beforeEach(() => {
  localStorage.clear()
  stubReducedMotion(false)
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('useAmbient', () => {
  it('is on by default without reduced motion', () => {
    const { result } = renderHook(() => useAmbient(), { wrapper })
    expect(result.current.ambient).toBe(true)
  })

  it('remembers the choice under spill.ambient', () => {
    const first = renderHook(() => useAmbient(), { wrapper })
    act(() => first.result.current.setAmbient(false))
    expect(localStorage.getItem('spill.ambient')).toBe('false')
    first.unmount()
    const second = renderHook(() => useAmbient(), { wrapper })
    expect(second.result.current.ambient).toBe(false)
  })

  it('is off by default when the system asks for reduced motion', () => {
    stubReducedMotion(true)
    const { result } = renderHook(() => useAmbient(), { wrapper })
    expect(result.current.ambient).toBe(false)
  })

  it('still works in memory when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const { result } = renderHook(() => useAmbient(), { wrapper })
    expect(result.current.ambient).toBe(true)
    act(() => result.current.setAmbient(false))
    expect(result.current.ambient).toBe(false)
  })
})
