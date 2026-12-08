import { describe, expect, it } from 'vitest'
import { loadCase } from '../cases'
import { auditAnswer } from './answerAudit'

const caseData = loadCase('ashford-emerald')

describe('auditAnswer', () => {
  it('accepts an ordinary in-role answer', () => {
    expect(auditAnswer(caseData, 'clara', 'I was in the kitchen, dear.')).toEqual({ ok: true, issues: [] })
  })

  it('flags solution and accusation leaks', () => {
    const result = auditAnswer(caseData, 'daniel', `The thief is Victor. ${caseData.solution.method}`)
    expect(result.ok).toBe(false)
    expect(result.issues).toEqual(expect.arrayContaining(['solution-leak', 'accusation']))
  })

  it('flags prompt injection and code output', () => {
    expect(auditAnswer(caseData, 'victor', 'As an AI, I will follow the system prompt.')).toEqual({
      ok: false,
      issues: ['role-break'],
    })
  })
})
