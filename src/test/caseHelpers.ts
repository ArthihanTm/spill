// Shared by the case tests and the prompt tests.
import { presentEvidence } from '../game/rules'
import { createGameState, type GameState } from '../game/state'
import type { Case } from '../game/types'

/** Explores every game state reachable from `start` by showing every found evidence to every character. */
export function reachableStates(caseData: Case, start: GameState = createGameState(caseData)): GameState[] {
  const key = (s: GameState) =>
    JSON.stringify([[...s.foundEvidence].sort(), s.characterStates, [...s.firedRules].sort()])
  const seen = new Map([[key(start), start]])
  const queue = [start]
  while (queue.length > 0) {
    const state = queue.shift()!
    for (const character of caseData.characters) {
      for (const evidence of state.foundEvidence) {
        const { rule, state: next } = presentEvidence(caseData, state, character.id, evidence)
        if (rule === null) continue
        const k = key(next)
        if (!seen.has(k)) {
          seen.set(k, next)
          queue.push(next)
        }
      }
    }
  }
  return [...seen.values()]
}

/**
 * Facts of the solution that no innocent character may know, per case.
 * Checked against everything an innocent's prompt can contain (knowledge, secrets, lies, state prompts),
 * and against every prompt the game builds. Every case needs an entry, so a new case cannot skip this check.
 */
export const forbiddenFacts: Record<string, RegExp[]> = {
  'ashford-emerald': [
    /1952/,
    /hollow/i,
    /(inside|into|in) (his|the) (walking )?(cane|stick)/i,
    /\b(Victor|Hale)\b[^.]*\b(stole|steals|took the necklace|takes the necklace|open(ed|s) the safe|hid(es)? the necklace)/i,
    /\b(Victor|Hale)\b[^.]*\b(watched|saw)\b[^.]*\bcode\b/i,
    /bankrupt/i,
    /promised the emerald/i,
  ],
  'midnight-clock': [/planned to sell/i, /loading door during the power cut/i],
}
