import type { Case, CharacterId, EvidenceId } from './types'

export interface NotebookContradiction {
  character: CharacterId
  statement: string
  /** The evidence whose rule moves the character into a state that drops this lie; null if none does. */
  contradictedBy: EvidenceId | null
  explanation: string
}

/** Facts that should be marked as contradictions in the detective's notebook. */
export function notebookContradictions(caseData: Case): NotebookContradiction[] {
  return caseData.characters.flatMap((character) =>
    character.lies.map((lie) => {
      const rule = caseData.rules.find(
        (candidate) =>
          candidate.character === character.id &&
          candidate.setState !== undefined &&
          lie.droppedIn.includes(candidate.setState),
      )
      return {
        character: character.id,
        statement: lie.claim,
        contradictedBy: rule?.evidence ?? null,
        explanation: lie.truth,
      }
    }),
  )
}
