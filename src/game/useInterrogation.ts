import { useCallback, useRef, useState } from 'react'
import { useStreamedText, type StreamedText } from '../dialog/useStreamedText'
import type { ChatEngine, ChatMessage } from '../llm/engine'
import { buildCharacterPrompt } from './prompt'
import { createGameState, type GameState } from './state'
import type { Case, CharacterId } from './types'

type Turn = { role: 'user' | 'assistant'; content: string }

export interface Interrogation {
  activeId: CharacterId
  game: GameState
  setGame(update: (game: GameState) => GameState): void
  /** The answer currently shown, null before the first question to this suspect. */
  stream: AsyncIterable<string> | null
  answer: StreamedText
  ask(question: string): void
  switchTo(characterId: CharacterId): void
  /** Questions and finished answers so far with this character (issue #19). */
  history(characterId: CharacterId): Turn[]
  questionsAsked(characterId: CharacterId): number
}

/**
 * Runs the interrogation: one conversation per suspect, each question sent with that suspect's
 * current prompt (built from the game state) and their own history only.
 */
export function useInterrogation(caseData: Case, engine: ChatEngine): Interrogation {
  const [activeId, setActiveId] = useState(caseData.characters[0].id)
  const [game, setGameState] = useState(() => createGameState(caseData))
  const [histories, setHistories] = useState<Record<CharacterId, Turn[]>>({})
  const [asked, setAsked] = useState<Record<CharacterId, number>>({})
  const [stream, setStream] = useState<AsyncIterable<string> | null>(null)
  const runRef = useRef(0)
  const busyRef = useRef(false)
  const answer = useStreamedText(stream)

  const ask = (question: string) => {
    const text = question.trim()
    if (!text || busyRef.current) return
    busyRef.current = true
    const run = ++runRef.current
    const id = activeId
    const past = histories[id] ?? []
    const messages: ChatMessage[] = [
      { role: 'system', content: buildCharacterPrompt(caseData, game, id) },
      ...past,
      { role: 'user', content: text },
    ]
    const source = engine.reply(messages)
    async function* recorded() {
      let reply = ''
      let finished = false
      try {
        for await (const chunk of source) {
          reply += chunk
          yield chunk
        }
        finished = true
      } finally {
        if (runRef.current === run) {
          busyRef.current = false
          if (finished) {
            setHistories((h) => ({
              ...h,
              [id]: [...(h[id] ?? []), { role: 'user', content: text }, { role: 'assistant', content: reply }],
            }))
          }
        }
      }
    }
    setAsked((a) => ({ ...a, [id]: (a[id] ?? 0) + 1 }))
    setStream(recorded())
  }

  const switchTo = (characterId: CharacterId) => {
    if (characterId === activeId) return
    if (busyRef.current) engine.interrupt()
    runRef.current += 1
    busyRef.current = false
    setStream(null)
    setActiveId(characterId)
  }

  const setGame = useCallback((update: (g: GameState) => GameState) => setGameState(update), [])

  return {
    activeId,
    game,
    setGame,
    stream,
    answer,
    ask,
    switchTo,
    history: (id) => histories[id] ?? [],
    questionsAsked: (id) => asked[id] ?? 0,
  }
}
