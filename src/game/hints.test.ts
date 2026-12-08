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

  it('only suggests evidence that would work on that character right now', () => {
    // The first rule needs a state Daniel is not in yet, so showing the footprints now would do nothing.
    const blocked = {
      ...caseData,
      rules: caseData.rules.map((r) => (r.id === 'daniel_footprints' ? { ...r, requiresState: ['admits_debt'] } : r)),
    }
    const hint = nextHint(blocked, createGameState(blocked), 3)
    expect(hint?.character).not.toBe('daniel')
    expect(hint).toMatchObject({ character: 'clara', evidence: 'cufflink' })
  })

  it('does not reveal a hint after the case is over', () => {
    const state = { ...createGameState(caseData), accusation: { suspect: 'victor', presentedEvidence: [], outcome: 'wrong_suspect' as const } }
    expect(nextHint(caseData, state, 10)).toBeNull()
  })
})
