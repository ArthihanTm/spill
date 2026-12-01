import type { Case, CharacterId, EvidenceId, StateId } from './types'

/** Result of the accusation, set once the game is over. */
export interface AccusationResult {
  suspect: CharacterId
  presentedEvidence: EvidenceId[]
  outcome: AccusationOutcome
}

export type AccusationOutcome = 'solved' | 'insufficient_evidence' | 'wrong_suspect'

/** Everything that changes while playing one case. Plain JSON, so it can be saved to localStorage. */
export interface GameState {
  caseId: string
  /** Evidence the player has, in the order it was found. */
  foundEvidence: EvidenceId[]
  /** Current state of every character. */
  characterStates: Record<CharacterId, StateId>
  /**
   * Every state each character has been in, in order, starting with the initial state.
   * A character keeps what they admitted: the prompts of all these states go into their prompt.
   */
  reachedStates: Record<CharacterId, StateId[]>
  /** Ids of rules that have already fired. Each rule fires only once. */
  firedRules: string[]
  /** Which evidence has been shown to which character (also when no rule fired). */
  shown: { character: CharacterId; evidence: EvidenceId }[]
  /** Set when the player has accused someone. The game is over then. */
  accusation: AccusationResult | null
}

export function createGameState(caseData: Case): GameState {
  return {
    caseId: caseData.id,
    foundEvidence: caseData.evidence.filter((e) => e.availableFromStart).map((e) => e.id),
    characterStates: Object.fromEntries(caseData.characters.map((c) => [c.id, c.initialState])),
    reachedStates: Object.fromEntries(caseData.characters.map((c) => [c.id, [c.initialState]])),
    firedRules: [],
    shown: [],
    accusation: null,
  }
}

export function hasEvidence(state: GameState, evidenceId: EvidenceId): boolean {
  return state.foundEvidence.includes(evidenceId)
}

export function wasShown(state: GameState, characterId: CharacterId, evidenceId: EvidenceId): boolean {
  return state.shown.some((s) => s.character === characterId && s.evidence === evidenceId)
}

export function isGameOver(state: GameState): boolean {
  return state.accusation !== null
}

/**
 * State prompts for a character's prompt, oldest first: one per state they have reached.
 * Empty prompts (usually the initial state) are left out.
 */
export function statePrompts(caseData: Case, state: GameState, characterId: CharacterId): string[] {
  const character = caseData.characters.find((c) => c.id === characterId)
  if (!character) throw new Error(`Unknown character: ${characterId}`)
  return (state.reachedStates[characterId] ?? [])
    .map((id) => character.states.find((s) => s.id === id)?.prompt ?? '')
    .filter((prompt) => prompt !== '')
}
