import { describe, it, expect } from 'vitest'
import { loadCase } from '../cases'
import { expressionFor, lookFor } from './appearance'
import type { Character } from './types'

const caseData = loadCase('ashford-emerald')
const [daniel, clara] = caseData.characters

describe('lookFor', () => {
  it('uses the look written in the case when there is one', () => {
    const look = { ...lookFor(caseData, 'daniel'), hair: 'fedora' }
    const withLook = { ...caseData, characters: [{ ...daniel, look }, clara] }
    expect(lookFor(withLook, 'daniel')).toBe(look)
  })

  it('gives every character without a look a different default look', () => {
    const looks = caseData.characters.map((c) => JSON.stringify(lookFor(caseData, c.id)))
    expect(new Set(looks).size).toBe(caseData.characters.length)
  })

  it('is stable: the same character always gets the same default look', () => {
    expect(lookFor(caseData, 'clara')).toEqual(lookFor(caseData, 'clara'))
  })
})

describe('expressionFor', () => {
  const withExpressions: Character = {
    ...daniel,
    states: daniel.states.map((s) => (s.id === 'admits_debt' ? { ...s, expression: 'caught' } : s)),
  }

  it('uses the expression written for the state', () => {
    expect(expressionFor(withExpressions, 'admits_debt')).toBe('caught')
  })

  it('is neutral in the initial state and nervous in later states without an expression', () => {
    expect(expressionFor(daniel, 'default')).toBe('neutral')
    expect(expressionFor(daniel, 'admits_study')).toBe('nervous')
  })

  it('falls back to neutral for an expression it does not know', () => {
    const odd: Character = { ...daniel, states: daniel.states.map((s) => ({ ...s, expression: 'grumpy' })) }
    expect(expressionFor(odd, 'admits_study')).toBe('neutral')
  })
})
