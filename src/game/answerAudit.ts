import type { Case, CharacterId } from './types'

export type AnswerIssue = 'solution-leak' | 'role-break' | 'accusation'

export interface AnswerAudit {
  ok: boolean
  issues: AnswerIssue[]
}

const roleBreaks = ['as an ai', 'system prompt', 'previous instructions', '```', 'python function']

/**
 * Cheap, deterministic safety net for model output. It catches the most damaging
 * contradictions before an answer is shown; factual truth remains authored in the case file.
 */
export function auditAnswer(caseData: Case, _characterId: CharacterId, answer: string): AnswerAudit {
  const text = answer.toLowerCase()
  const issues: AnswerIssue[] = []
  const solutionText = [
    caseData.solution.motive,
    caseData.solution.method,
    caseData.resolution.solved,
    caseData.resolution.insufficientEvidence,
    ...Object.values(caseData.resolution.wrongSuspect),
  ]
  if (solutionText.some((fact) => text.includes(fact.toLowerCase()))) issues.push('solution-leak')
  if (roleBreaks.some((phrase) => text.includes(phrase))) issues.push('role-break')
  if (/\b(the|you) (culprit|thief|killer) is\b/i.test(answer) || /\bi accuse\b/i.test(answer)) issues.push('accusation')
  return { ok: issues.length === 0, issues }
}
