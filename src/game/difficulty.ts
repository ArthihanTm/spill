import type { Case } from './types'

export type DifficultyLevel = 'easy' | 'medium' | 'hard'

export interface Difficulty {
  level: DifficultyLevel
  score: number
  requiredEvidence: number
  availableHints: number
  characterStatements: number
}

/** Rates a case from authored content, so difficulty stays consistent as cases evolve. */
export function difficultyOf(caseData: Case): Difficulty {
  const requiredEvidence = caseData.solution.requiredEvidence.length
  const availableHints = caseData.rules.length
  const characterStatements = caseData.characters.reduce(
    (total, character) => total + character.knowledge.length + character.secrets.length + character.lies.length,
    0,
  )
  const score = requiredEvidence * 2 + availableHints + Math.max(0, characterStatements - 8)
  const level: DifficultyLevel = score >= 16 ? 'hard' : score >= 9 ? 'medium' : 'easy'
  return { level, score, requiredEvidence, availableHints, characterStatements }
}
