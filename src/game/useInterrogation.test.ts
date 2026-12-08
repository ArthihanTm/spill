import { describe, it, expect, vi } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { loadCase } from '../cases'
import { fakeStream } from '../demo/fakeStream'
import type { ChatEngine, ChatMessage } from '../llm/engine'
import { buildCharacterPrompt } from './prompt'
import { createGameState } from './state'
import { useInterrogation } from './useInterrogation'
import { useStreamedText } from '../dialog/useStreamedText'

const caseData = loadCase('ashford-emerald')

function recordingEngine(wordMs = 0) {
  const calls: ChatMessage[][] = []
  let n = 0
  const engine: ChatEngine = {
    reply: (messages) => {
      calls.push(messages)
      n += 1
      // With a word delay the answer is long, so a test can act while it is still coming.
      return fakeStream(`Answer ${n}.${wordMs > 0 ? ' And so on.'.repeat(40) : ''}`, { thinkMs: 0, wordMs })
    },
    interrupt: vi.fn(),
  }
  return { engine, calls }
}

function setup(wordMs = 0) {
  const rec = recordingEngine(wordMs)
  const hook = renderHook(() => {
    const i = useInterrogation(caseData, rec.engine)
    const answer = useStreamedText(i.stream)
    return { ...i, answer }
  })
  return { ...rec, hook }
}

describe('useInterrogation', () => {
  it('starts with the first suspect and nothing asked', () => {
    const { hook } = setup()
    expect(hook.result.current.activeId).toBe('daniel')
    expect(hook.result.current.questionsAsked('daniel')).toBe(0)
    expect(hook.result.current.stream).toBeNull()
  })

  it('sends the character prompt and the question, and remembers the answer', async () => {
    const { hook, calls } = setup()
    act(() => hook.result.current.ask('Where were you?'))
    await waitFor(() => expect(hook.result.current.answer.phase).toBe('done'))
    expect(calls[0]).toEqual([
      { role: 'system', content: buildCharacterPrompt(caseData, createGameState(caseData), 'daniel') },
      { role: 'user', content: 'Where were you?' },
    ])
    expect(hook.result.current.answer.text).toBe('Answer 1.')
    await waitFor(() =>
      expect(hook.result.current.history('daniel')).toEqual([
        { role: 'user', content: 'Where were you?' },
        { role: 'assistant', content: 'Answer 1.' },
      ]),
    )
    expect(hook.result.current.questionsAsked('daniel')).toBe(1)
  })

  it('includes earlier questions and answers of the same character', async () => {
    const { hook, calls } = setup()
    act(() => hook.result.current.ask('First?'))
    await waitFor(() => expect(hook.result.current.history('daniel')).toHaveLength(2))
    act(() => hook.result.current.ask('Second?'))
    await waitFor(() => expect(calls).toHaveLength(2))
    expect(calls[1].slice(1)).toEqual([
      { role: 'user', content: 'First?' },
      { role: 'assistant', content: 'Answer 1.' },
      { role: 'user', content: 'Second?' },
    ])
  })

  it('keeps a separate history for each character', async () => {
    const { hook, calls } = setup()
    act(() => hook.result.current.ask('Daniel?'))
    await waitFor(() => expect(hook.result.current.history('daniel')).toHaveLength(2))
    act(() => hook.result.current.switchTo('clara'))
    act(() => hook.result.current.ask('Clara?'))
    await waitFor(() => expect(calls).toHaveLength(2))
    expect(calls[1][0].content).toContain('Clara Wren')
    expect(calls[1].slice(1)).toEqual([{ role: 'user', content: 'Clara?' }])
    expect(hook.result.current.questionsAsked('clara')).toBe(1)
    expect(hook.result.current.questionsAsked('daniel')).toBe(1)
  })

  it('interrupts the model and drops the unfinished answer when switching mid-answer', async () => {
    const { hook, engine } = setup(30)
    act(() => hook.result.current.ask('Long answer please'))
    await waitFor(() => expect(hook.result.current.answer.phase).toBe('talking'))
    act(() => hook.result.current.switchTo('clara'))
    expect(engine.interrupt).toHaveBeenCalled()
    expect(hook.result.current.stream).toBeNull()
    await new Promise((r) => setTimeout(r, 150))
    expect(hook.result.current.history('daniel')).toEqual([])
  })

  it('ignores empty questions and questions while an answer is still coming', async () => {
    const { hook, calls } = setup(30)
    act(() => hook.result.current.ask('   '))
    expect(calls).toHaveLength(0)
    act(() => hook.result.current.ask('One'))
    act(() => hook.result.current.ask('Two'))
    expect(calls).toHaveLength(1)
  })
})
