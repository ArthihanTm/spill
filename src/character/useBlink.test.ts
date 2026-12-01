import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useBlink } from './useBlink'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('useBlink', () => {
  it('blinks for 120 ms after 3 s at the shortest random gap', () => {
    const { result } = renderHook(() => useBlink(true, () => 0))
    expect(result.current).toBe(false)
    act(() => vi.advanceTimersByTime(2999))
    expect(result.current).toBe(false)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current).toBe(true)
    act(() => vi.advanceTimersByTime(120))
    expect(result.current).toBe(false)
  })

  it('waits 6 s at the longest random gap', () => {
    const { result } = renderHook(() => useBlink(true, () => 1))
    act(() => vi.advanceTimersByTime(5999))
    expect(result.current).toBe(false)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current).toBe(true)
  })

  it('keeps blinking repeatedly', () => {
    const { result } = renderHook(() => useBlink(true, () => 0))
    act(() => vi.advanceTimersByTime(3120))
    expect(result.current).toBe(false)
    act(() => vi.advanceTimersByTime(3000))
    expect(result.current).toBe(true)
  })

  it('never blinks when disabled', () => {
    const { result } = renderHook(() => useBlink(false, () => 0))
    act(() => vi.advanceTimersByTime(10_000))
    expect(result.current).toBe(false)
  })
})
