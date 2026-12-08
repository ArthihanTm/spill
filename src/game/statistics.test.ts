import { describe, expect, it } from 'vitest'
import { loadCase } from '../cases'
import { accuse } from './accusation'
import { gameStatistics } from './statistics'
import { createGameState } from './state'
import { presentEvidence } from './rules'

const caseData = loadCase('ashford-emerald')

describe('gameStatistics', () => {
  it('summarises an active investigation', () => {
    let state = createGameState(caseData)
    state = presentEvidence(caseData, state, 'victor', 'cufflink').state
    state = presentEvidence(caseData, state, 'clara', 'cufflink').state
    expect(gameStatistics(state, 3)).toEqual({
      questionsAsked: 3,
      evidenceFound: 4,
      evidenceShown: 2,
      charactersQuestioned: 2,
      rulesTriggered: 2,
      outcome: null,
    })
  })

  it('includes the final accusation outcome and normalises invalid counts', () => {
    const state = accuse(caseData, createGameState(caseData), 'victor', []).state
    expect(gameStatistics(state, -2)).toMatchObject({ questionsAsked: 0, outcome: 'insufficient_evidence' })
  })
})
