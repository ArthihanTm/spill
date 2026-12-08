import { describe, expect, it } from 'vitest'
import { loadCase } from '../cases'
import { difficultyOf } from './difficulty'

describe('difficultyOf', () => {
  it('rates the first case from its evidence and character content', () => {
    const difficulty = difficultyOf(loadCase('ashford-emerald'))
    expect(difficulty.level).toBe('hard')
    expect(difficulty.requiredEvidence).toBe(2)
    expect(difficulty.availableHints).toBe(7)
    expect(difficulty.characterStatements).toBeGreaterThan(20)
  })
})
