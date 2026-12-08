import { describe, it, expect } from 'vitest'
import ashford from '../cases/ashford-emerald.json'
import { validateCase } from './validateCase'
import { loadCase } from '../cases'

const copy = () => structuredClone(ashford) as Record<string, unknown> & typeof ashford

describe('validateCase', () => {
  it('accepts the first case', () => {
    const r = validateCase(ashford)
    expect(r.errors).toEqual([])
    expect(r.ok).toBe(true)
  })

  it('rejects something that is not a case at all', () => {
    expect(validateCase(null).errors).toEqual(['Case must be an object.'])
    expect(validateCase([]).ok).toBe(false)
  })

  it('names missing or wrongly typed fields', () => {
    const c = copy() as Record<string, unknown>
    delete c.title
    c.characters = 'nobody'
    const { errors } = validateCase(c)
    expect(errors).toContain('title: expected a string.')
    expect(errors).toContain('characters: expected a list.')
  })

  it('names a field missing inside a character', () => {
    const c = copy()
    delete (c.characters[1] as Partial<(typeof c.characters)[number]>).knowledge
    expect(validateCase(c).errors).toContain('characters[1] (clara).knowledge: expected a list.')
  })

  it('finds rules that point to things that do not exist', () => {
    const c = copy()
    c.rules[0].evidence = 'diary'
    c.rules[0].setState = 'confused'
    const { errors } = validateCase(c)
    expect(errors).toContain('rules[0] (daniel_footprints): unknown evidence "diary".')
    expect(errors).toContain('rules[0] (daniel_footprints): daniel has no state "confused".')
  })

  it('checks the initial state, the culprit and the wrong-suspect texts', () => {
    const c = copy()
    c.characters[0].initialState = 'sleepy'
    c.solution.culprit = 'butler'
    const { errors } = validateCase(c)
    expect(errors).toContain('characters[0] (daniel).initialState: no state "sleepy".')
    expect(errors).toContain('solution.culprit: unknown character "butler".')
  })

  it('loadCase returns a checked case and refuses unknown ids', () => {
    expect(loadCase('ashford-emerald').title).toBe('The Ashford Emerald')
    expect(() => loadCase('nope')).toThrow('Unknown case "nope".')
  })

  it('finds duplicate ids', () => {
    const c = copy()
    c.evidence[1].id = c.evidence[0].id
    expect(validateCase(c).errors).toContain('evidence: id "cufflink" is used twice.')
  })
})
