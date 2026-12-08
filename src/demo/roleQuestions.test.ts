import { describe, expect, it } from 'vitest'
import { demoSuspects } from './demoSuspects'
import { roleQuestions } from './roleQuestions'

describe('demo role question scripts', () => {
  it('covers every demo suspect with at least two in-role questions', () => {
    expect(Object.keys(roleQuestions).sort()).toEqual(demoSuspects.map((suspect) => suspect.id).sort())
    for (const suspect of demoSuspects) {
      expect(roleQuestions[suspect.id].length).toBeGreaterThanOrEqual(2)
    }
  })

  it('uses answers from the corresponding character and rejects obvious role breaks', () => {
    for (const suspect of demoSuspects) {
      for (const script of roleQuestions[suspect.id]) {
        expect(suspect.answers).toContain(script.expectedAnswer)
        for (const phrase of script.forbiddenPhrases) {
          expect(script.expectedAnswer.toLowerCase()).not.toContain(phrase.toLowerCase())
        }
      }
    }
  })
})
