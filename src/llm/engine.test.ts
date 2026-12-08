import { describe, it, expect, vi } from 'vitest'
import { DEFAULT_MODEL, fakeEngine, pickModel, webllmEngine, type ChatMessage, type MlcLike } from './engine'

const collect = async (s: AsyncIterable<string>) => {
  let out = ''
  for await (const c of s) out += c
  return out
}

const messages: ChatMessage[] = [
  { role: 'system', content: 'You are Clara.' },
  { role: 'user', content: 'Hello?' },
]

function mlc(chunks: string[], opts: { rejectSystem?: boolean } = {}) {
  const calls: unknown[] = []
  const engine: MlcLike = {
    chat: {
      completions: {
        create: async (req) => {
          calls.push(req)
          if (opts.rejectSystem && req.messages.some((m) => m.role === 'system')) {
            throw new Error('System prompt is not supported by this model')
          }
          return (async function* () {
            for (const c of chunks) yield { choices: [{ delta: { content: c } }] }
            yield { choices: [] }
          })()
        },
      },
    },
    interruptGenerate: vi.fn(),
  }
  return { engine, calls }
}

describe('webllmEngine', () => {
  it('streams the answer text chunk by chunk', async () => {
    const { engine, calls } = mlc(['Good ', 'evening.'])
    expect(await collect(webllmEngine(engine).reply(messages))).toBe('Good evening.')
    expect(calls[0]).toMatchObject({ messages, stream: true })
  })

  it('moves the system prompt into the first user message for models that refuse a system role', async () => {
    const { engine, calls } = mlc(['Yes.'], { rejectSystem: true })
    const chat = webllmEngine(engine)
    expect(await collect(chat.reply(messages))).toBe('Yes.')
    expect(calls[1]).toMatchObject({ messages: [{ role: 'user', content: 'You are Clara.\n\nHello?' }] })
    await collect(chat.reply(messages))
    expect(calls).toHaveLength(3)
  })

  it('passes other errors on', async () => {
    const engine: MlcLike = {
      chat: { completions: { create: async () => Promise.reject(new Error('GPU lost')) } },
      interruptGenerate: vi.fn(),
    }
    await expect(collect(webllmEngine(engine).reply(messages))).rejects.toThrow('GPU lost')
  })

  it('interrupts the model', () => {
    const { engine } = mlc([])
    webllmEngine(engine).interrupt()
    expect(engine.interruptGenerate).toHaveBeenCalled()
  })
})

describe('fakeEngine', () => {
  it('answers in character without a model, for tests and devices without WebGPU', async () => {
    const text = await collect(fakeEngine({ thinkMs: 0, wordMs: 0 }).reply(messages))
    expect(text.length).toBeGreaterThan(0)
  })
})

describe('pickModel', () => {
  it('uses the default model without a choice in the address', () => {
    expect(pickModel('')).toBe(DEFAULT_MODEL)
  })
  it('takes ?model= from the address', () => {
    expect(pickModel('?model=Llama-3.2-1B-Instruct-q4f16_1-MLC')).toBe('Llama-3.2-1B-Instruct-q4f16_1-MLC')
    expect(pickModel('?x=1&model=fake')).toBe('fake')
  })
})
