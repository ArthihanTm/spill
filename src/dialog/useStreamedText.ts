import { useCallback, useSyncExternalStore } from 'react'

export type StreamPhase = 'idle' | 'thinking' | 'talking' | 'done'

export interface StreamedText {
  text: string
  phase: StreamPhase
  error: boolean
}

interface Entry {
  snapshot: StreamedText
  listeners: Set<() => void>
}

const IDLE: StreamedText = { text: '', phase: 'idle', error: false }
const entries = new WeakMap<AsyncIterable<string>, Entry>()

/**
 * Reads a stream exactly once, the first time anyone asks for it, and keeps what it produced.
 * An async generator cannot be iterated twice, so a remount (StrictMode, Fast Refresh) must not start over.
 */
function entryFor(stream: AsyncIterable<string>): Entry {
  const existing = entries.get(stream)
  if (existing) return existing
  const entry: Entry = { snapshot: { text: '', phase: 'thinking', error: false }, listeners: new Set() }
  entries.set(stream, entry)
  const update = (next: Partial<StreamedText>) => {
    entry.snapshot = { ...entry.snapshot, ...next }
    entry.listeners.forEach((l) => l())
  }
  void (async () => {
    try {
      for await (const chunk of stream) update({ text: entry.snapshot.text + chunk, phase: 'talking' })
      update({ phase: 'done' })
    } catch {
      update({ phase: 'done', error: true })
    }
  })()
  return entry
}

/**
 * Text of a stream (e.g. a language model answer) as it arrives.
 * A new stream shows its own text at once; a replaced stream is no longer shown.
 * Replacing a stream does not stop it: whoever produces it (the model) must be interrupted separately.
 */
export function useStreamedText(stream: AsyncIterable<string> | null): StreamedText {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!stream) return () => {}
      const entry = entryFor(stream)
      entry.listeners.add(onChange)
      return () => entry.listeners.delete(onChange)
    },
    [stream],
  )
  return useSyncExternalStore(subscribe, () => (stream ? entryFor(stream).snapshot : IDLE))
}
