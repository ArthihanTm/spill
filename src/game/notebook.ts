import type { Case, CharacterId, EvidenceId } from './types'

export interface NotebookContradiction {
  character: CharacterId
  statement: string
  contradictedBy: EvidenceId
  explanation: string
}

/** Facts that should be marked as contradictions in the detective's notebook. */
export function notebookContradictions(caseData: Case): NotebookContradiction[] {
  return caseData.characters.flatMap((character) =>
    character.lies.map((lie) => {
      const rule = caseData.rules.find((candidate) => candidate.character === character.id && candidate.setState && candidate.reaction)
      return {
        character: character.id,
        statement: lie.claim,
        contradictedBy: rule?.evidence ?? '',
        explanation: lie.truth,
      }
    }),
  )
}
