// The one door between the game and a language model: stream an answer, or interrupt it.
import { fakeStream } from '../demo/fakeStream'

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface ChatEngine {
  reply(messages: ChatMessage[]): AsyncIterable<string>
  /** Stops the answer that is being generated, e.g. when the player switches suspects. */
  interrupt(): void
}

/** Model used until the team has picked one (issue #8). Override with ?model=<id> or ?model=fake. */
export const DEFAULT_MODEL = 'Llama-3.2-3B-Instruct-q4f16_1-MLC'

export function pickModel(search: string): string {
  return new URLSearchParams(search).get('model') || DEFAULT_MODEL
}

/** The part of WebLLM's engine this adapter uses, so tests can pass a fake. */
export interface MlcLike {
  chat: {
    completions: {
      create(req: {
        messages: ChatMessage[]
        stream: true
        temperature: number
        max_tokens: number
      }): Promise<AsyncIterable<{ choices: { delta?: { content?: string | null } }[] }>>
    }
  }
  interruptGenerate(): void
}

/** Some chat templates reject a system role; then the system prompt goes in front of the first user message. */
function inlineSystem(messages: ChatMessage[]): ChatMessage[] {
  const system = messages.filter((m) => m.role === 'system').map((m) => m.content)
  const rest = messages.filter((m) => m.role !== 'system')
  if (system.length === 0) return rest
  const first = rest.findIndex((m) => m.role === 'user')
  return rest.map((m, i) => (i === first ? { ...m, content: `${system.join('\n\n')}\n\n${m.content}` } : m))
}

export function webllmEngine(engine: MlcLike): ChatEngine {
  let systemRefused = false
  const create = (messages: ChatMessage[]) =>
    engine.chat.completions.create({
      messages: systemRefused ? inlineSystem(messages) : messages,
      stream: true,
      temperature: 0.7,
      max_tokens: 200,
    })
  return {
    async *reply(messages) {
      let stream
      try {
        stream = await create(messages)
      } catch (e) {
        if (systemRefused || !/system/i.test(String(e))) throw e
        systemRefused = true
        stream = await create(messages)
      }
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content
        if (text) yield text
      }
    },
    interrupt: () => engine.interruptGenerate(),
  }
}

const FAKE_ANSWERS = [
  "I'm afraid I can't help you much there, detective.",
  'I told you everything I know. Honestly.',
  "Why would you ask me that? I was nowhere near the study.",
]

/** Answers without a model: for tests, demos and devices without WebGPU (?model=fake). */
export function fakeEngine(timing: { thinkMs?: number; wordMs?: number } = {}): ChatEngine {
  let turn = 0
  return {
    reply: () => fakeStream(`(demo) ${FAKE_ANSWERS[turn++ % FAKE_ANSWERS.length]}`, timing),
    interrupt: () => {},
  }
}
