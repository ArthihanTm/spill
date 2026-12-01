const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

/**
 * Stand-in for the language model until WebLLM is wired up:
 * waits a moment, then yields the text word by word.
 */
export async function* fakeStream(
  text: string,
  { thinkMs = 700, wordMs = 90 }: { thinkMs?: number; wordMs?: number } = {},
): AsyncIterable<string> {
  await sleep(thinkMs)
  for (const word of text.match(/\S+\s*/g) ?? []) {
    yield word
    await sleep(wordMs)
  }
}
