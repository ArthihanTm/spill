import { describe, expect, it } from 'vitest'
import { loadCase } from '../cases'
import { nextHint } from './hints'
import { createGameState } from './state'

const caseData = loadCase('ashford-emerald')

describe('nextHint', () => {
  it('waits until the player has been stuck for three questions', () => {
    const state = createGameState(caseData)
    expect(nextHint(caseData, state, 2)).toBeNull()
    expect(nextHint(caseData, state, 3)).not.toBeNull()
  })

  it('does not reveal a hint after the case is over', () => {
    const state = { ...createGameState(caseData), accusation: { suspect: 'victor', presentedEvidence: [], outcome: 'wrong_suspect' as const } }
    expect(nextHint(caseData, state, 10)).toBeNull()
  })
})
