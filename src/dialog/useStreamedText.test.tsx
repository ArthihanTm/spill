import { describe, it, expect } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { useStreamedText } from './useStreamedText'
import { controlledStream } from '../test/controlledStream'

describe('useStreamedText', () => {
  it('is idle without a stream', () => {
    const { result } = renderHook(() => useStreamedText(null))
    expect(result.current).toEqual({ text: '', phase: 'idle', error: false })
  })

  it('is thinking until the first chunk arrives', () => {
    const s = controlledStream()
    const { result } = renderHook(() => useStreamedText(s))
    expect(result.current.phase).toBe('thinking')
  })

  it('appends chunks while talking', async () => {
    const s = controlledStream()
    const { result } = renderHook(() => useStreamedText(s))
    act(() => {
      s.push('I was ')
      s.push('home.')
    })
    await waitFor(() => expect(result.current.text).toBe('I was home.'))
    expect(result.current.phase).toBe('talking')
  })

  it('is done when the stream ends', async () => {
    const s = controlledStream()
    const { result } = renderHook(() => useStreamedText(s))
    act(() => {
      s.push('Fine.')
      s.end()
    })
    await waitFor(() => expect(result.current.phase).toBe('done'))
    expect(result.current.text).toBe('Fine.')
  })

  it('is done with empty text when the stream ends without chunks', async () => {
    const s = controlledStream()
    const { result } = renderHook(() => useStreamedText(s))
    act(() => s.end())
    await waitFor(() => expect(result.current.phase).toBe('done'))
    expect(result.current.text).toBe('')
  })

  it('keeps partial text and flags an error when the stream fails', async () => {
    const s = controlledStream()
    const { result } = renderHook(() => useStreamedText(s))
    act(() => {
      s.push('Partial')
      s.fail()
    })
    await waitFor(() => expect(result.current.phase).toBe('done'))
    expect(result.current).toEqual({ text: 'Partial', phase: 'done', error: true })
  })

  it('ignores chunks from a replaced stream', async () => {
    const a = controlledStream()
    const b = controlledStream()
    const { result, rerender } = renderHook(({ s }) => useStreamedText(s), { initialProps: { s: a } })
    act(() => a.push('Old '))
    await waitFor(() => expect(result.current.text).toBe('Old '))
    rerender({ s: b })
    act(() => {
      a.push('stale')
      b.push('New')
    })
    await waitFor(() => expect(result.current.text).toBe('New'))
    await new Promise((r) => setTimeout(r, 20))
    expect(result.current.text).toBe('New')
  })
})
