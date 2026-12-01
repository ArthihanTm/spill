/** A stream whose chunks a test releases by hand. */
export interface ControlledStream extends AsyncIterable<string> {
  push(chunk: string): void
  end(): void
  fail(): void
}

type Item = { chunk: string } | { done: true } | { error: Error }

export function controlledStream(): ControlledStream {
  const queue: Item[] = []
  let wake: (() => void) | null = null
  const add = (item: Item) => {
    queue.push(item)
    wake?.()
    wake = null
  }
  return {
    push: (chunk) => add({ chunk }),
    end: () => add({ done: true }),
    fail: () => add({ error: new Error('stream failed') }),
    async *[Symbol.asyncIterator]() {
      for (;;) {
        while (queue.length === 0) await new Promise<void>((r) => (wake = r))
        const item = queue.shift()!
        if ('done' in item) return
        if ('error' in item) throw item.error
        yield item.chunk
      }
    },
  }
}
