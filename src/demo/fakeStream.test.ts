import { describe, it, expect } from 'vitest'
import { fakeStream } from './fakeStream'

describe('fakeStream', () => {
  it('yields the whole text word by word', async () => {
    const chunks: string[] = []
    for await (const c of fakeStream('I was home.', { thinkMs: 0, wordMs: 0 })) chunks.push(c)
    expect(chunks.join('')).toBe('I was home.')
    expect(chunks.length).toBe(3)
  })
})
