import { hasEvidence, isGameOver, wasShown, type GameState } from './state'
import type { Case, CharacterId, EvidenceId, EvidenceRule, StateId } from './types'

export interface PresentResult {
  state: GameState
  /** The rule that fired, or null if showing the evidence changed nothing. */
  rule: EvidenceRule | null
  /** Evidence the player received because of this rule. */
  newEvidence: EvidenceId[]
  /** New state of the character, if it changed. */
  newCharacterState: StateId | null
  /** true if the player had already shown this evidence to this character before. */
  alreadyShown: boolean
}

/** Finds the rule that fires when `evidenceId` is shown to `characterId` in the current state. */
export function findRule(
  caseData: Case,
  state: GameState,
  characterId: CharacterId,
  evidenceId: EvidenceId,
): EvidenceRule | null {
  const characterState = state.characterStates[characterId]
  return (
    caseData.rules.find(
      (rule) =>
        rule.character === characterId &&
        rule.evidence === evidenceId &&
        !state.firedRules.includes(rule.id) &&
        (rule.requiresState === undefined || rule.requiresState.includes(characterState)),
    ) ?? null
  )
}

/**
 * The player shows a piece of evidence to a character. Returns the new state; does not mutate the old one.
 * Throws if the move is not allowed (unknown character, evidence not found yet, game over).
 */
export function presentEvidence(
  caseData: Case,
  state: GameState,
  characterId: CharacterId,
  evidenceId: EvidenceId,
): PresentResult {
  if (isGameOver(state)) throw new Error('The game is over.')
  if (!caseData.characters.some((c) => c.id === characterId)) {
    throw new Error(`Unknown character: ${characterId}`)
  }
  if (!hasEvidence(state, evidenceId)) {
    throw new Error(`Evidence not found yet: ${evidenceId}`)
  }

  const alreadyShown = wasShown(state, characterId, evidenceId)
  const rule = findRule(caseData, state, characterId, evidenceId)
  const shown = alreadyShown ? state.shown : [...state.shown, { character: characterId, evidence: evidenceId }]

  if (rule === null) {
    return {
      state: { ...state, shown },
      rule: null,
      newEvidence: [],
      newCharacterState: null,
      alreadyShown,
    }
  }

  const newEvidence = (rule.revealsEvidence ?? []).filter((id) => !hasEvidence(state, id))
  const newCharacterState =
    rule.setState !== undefined && rule.setState !== state.characterStates[characterId] ? rule.setState : null

  return {
    state: {
      ...state,
      shown,
      foundEvidence: [...state.foundEvidence, ...newEvidence],
      characterStates:
        newCharacterState === null
          ? state.characterStates
          : { ...state.characterStates, [characterId]: newCharacterState },
      reachedStates:
        newCharacterState === null || state.reachedStates[characterId]?.includes(newCharacterState)
          ? state.reachedStates
          : {
              ...state.reachedStates,
              [characterId]: [...(state.reachedStates[characterId] ?? []), newCharacterState],
            },
      firedRules: [...state.firedRules, rule.id],
    },
    rule,
    newEvidence,
    newCharacterState,
    alreadyShown,
  }
}
