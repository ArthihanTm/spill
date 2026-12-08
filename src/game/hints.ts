import type { Case, CharacterId, EvidenceId } from './types'
import { hasEvidence, type GameState } from './state'

export interface Hint {
  character: CharacterId
  evidence: EvidenceId
  text: string
}

/** Returns a non-spoiling hint after three questions without investigation progress. */
export function nextHint(caseData: Case, state: GameState, questionsSinceProgress: number): Hint | null {
  if (questionsSinceProgress < 3 || state.accusation !== null) return null
  // Only rules that would fire now: not fired yet, evidence in hand, and the character in a matching state.
  const candidate = caseData.rules.find(
    (rule) =>
      !state.firedRules.includes(rule.id) &&
      hasEvidence(state, rule.evidence) &&
      (rule.requiresState === undefined || rule.requiresState.includes(state.characterStates[rule.character])),
  )
  if (!candidate) return null
  const evidence = caseData.evidence.find((item) => item.id === candidate.evidence)
  return {
    character: candidate.character,
    evidence: candidate.evidence,
    text: `You may be missing something in the evidence. Try showing “${evidence?.name ?? candidate.evidence}” to the right person.`,
  }
}
