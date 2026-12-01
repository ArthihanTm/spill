import { useEffect, useState } from 'react'

export type StreamPhase = 'idle' | 'thinking' | 'talking' | 'done'

export interface StreamedText {
  text: string
  phase: StreamPhase
  error: boolean
}

interface Tagged extends StreamedText {
  stream: AsyncIterable<string> | null
}

const start = (stream: AsyncIterable<string> | null): Tagged => ({
  stream,
  text: '',
  phase: stream ? 'thinking' : 'idle',
  error: false,
})

/**
 * Collects the chunks of a text stream (e.g. a language model answer).
 * A new stream resets the text; chunks from a replaced stream are ignored.
 */
export function useStreamedText(stream: AsyncIterable<string> | null): StreamedText {
  const [state, setState] = useState<Tagged>(() => start(stream))

  useEffect(() => {
    if (!stream) return
    let current = true
    const iterator = stream[Symbol.asyncIterator]()
    const update = (fn: (s: Tagged) => Tagged) =>
      setState((s) => fn(s.stream === stream ? s : start(stream)))

    ;(async () => {
      try {
        for (;;) {
          const next = await iterator.next()
          if (!current) return
          if (next.done) break
          update((s) => ({ ...s, text: s.text + next.value, phase: 'talking' }))
        }
        update((s) => ({ ...s, phase: 'done' }))
      } catch {
        if (current) update((s) => ({ ...s, phase: 'done', error: true }))
      }
    })()

    return () => {
      current = false
      void iterator.return?.()
    }
  }, [stream])

  const view = state.stream === stream ? state : start(stream)
  return { text: view.text, phase: view.phase, error: view.error }
}
