import { describe, it, expect } from 'vitest'
import { StrictMode, type ReactNode } from 'react'
import { renderHook, waitFor, act } from '@testing-library/react'
import { useStreamedText } from './useStreamedText'
import { controlledStream } from '../test/controlledStream'
import { fakeStream } from '../demo/fakeStream'

describe('useStreamedText', () => {
  it('delivers the whole answer when React mounts the effect twice (StrictMode) with a stream from the start', async () => {
    const stream = fakeStream('I was home all night.', { thinkMs: 0, wordMs: 0 })
    const wrapper = ({ children }: { children: ReactNode }) => <StrictMode>{children}</StrictMode>
    const { result } = renderHook(() => useStreamedText(stream), { wrapper })
    await waitFor(() => expect(result.current.phase).toBe('done'))
    expect(result.current.text).toBe('I was home all night.')
  })

  it('shows the same text again when a stream is re-subscribed after it finished', async () => {
    const stream = fakeStream('Fine.', { thinkMs: 0, wordMs: 0 })
    const first = renderHook(() => useStreamedText(stream))
    await waitFor(() => expect(first.result.current.phase).toBe('done'))
    first.unmount()
    const second = renderHook(() => useStreamedText(stream))
    await waitFor(() => expect(second.result.current.phase).toBe('done'))
    expect(second.result.current.text).toBe('Fine.')
  })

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
