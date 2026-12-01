import { hasEvidence, isGameOver, type AccusationOutcome, type GameState } from './state'
import type { Case, CharacterId, EvidenceId } from './types'

export interface AccuseResult {
  state: GameState
  outcome: AccusationOutcome
  /** Required evidence the player did not present (only for the right suspect). */
  missingEvidence: EvidenceId[]
  /** Resolution text to show. */
  text: string
}

/**
 * Rules for winning:
 * - The player accuses exactly one character and presents evidence they have found.
 * - Right culprit and all `requiredEvidence` presented: solved.
 * - Right culprit, but required evidence missing: insufficient_evidence (the game is lost).
 * - Any other character: wrong_suspect (the game is lost).
 * Extra evidence does not hurt. There is only one accusation per game.
 */
export function accuse(
  caseData: Case,
  state: GameState,
  suspectId: CharacterId,
  presentedEvidence: EvidenceId[],
): AccuseResult {
  if (isGameOver(state)) throw new Error('The game is over.')
  if (!caseData.characters.some((c) => c.id === suspectId)) {
    throw new Error(`Unknown character: ${suspectId}`)
  }
  const notFound = presentedEvidence.filter((id) => !hasEvidence(state, id))
  if (notFound.length > 0) {
    throw new Error(`Evidence not found yet: ${notFound.join(', ')}`)
  }

  const evidence = [...new Set(presentedEvidence)]
  const { solution, resolution } = caseData
  let outcome: AccusationOutcome
  let missingEvidence: EvidenceId[] = []
  let text: string

  if (suspectId !== solution.culprit) {
    outcome = 'wrong_suspect'
    text = resolution.wrongSuspect[suspectId]
  } else {
    missingEvidence = solution.requiredEvidence.filter((id) => !evidence.includes(id))
    outcome = missingEvidence.length === 0 ? 'solved' : 'insufficient_evidence'
    text = outcome === 'solved' ? resolution.solved : resolution.insufficientEvidence
  }

  return {
    state: { ...state, accusation: { suspect: suspectId, presentedEvidence: evidence, outcome } },
    outcome,
    missingEvidence,
    text,
  }
}
