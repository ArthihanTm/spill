import type { AccusationOutcome, GameState } from './state'

export interface GameStatistics {
  questionsAsked: number
  evidenceFound: number
  evidenceShown: number
  charactersQuestioned: number
  rulesTriggered: number
  outcome: AccusationOutcome | null
}

/** Builds the end-of-case summary without exposing mutable game state to the UI. */
export function gameStatistics(state: GameState, questionsAsked: number): GameStatistics {
  return {
    questionsAsked: Math.max(0, Math.floor(questionsAsked)),
    evidenceFound: state.foundEvidence.length,
    evidenceShown: state.shown.length,
    charactersQuestioned: new Set(state.shown.map((entry) => entry.character)).size,
    rulesTriggered: state.firedRules.length,
    outcome: state.accusation?.outcome ?? null,
  }
}
