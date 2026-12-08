import { describe, expect, it } from 'vitest'
import { cases } from '../cases'
import { roleQuestionsFor } from './roleQuestions'

describe('role question scripts (issue #20)', () => {
  it('gives every character of every case at least three in-role questions', () => {
    for (const caseData of cases) {
      for (const c of caseData.characters) {
        expect(roleQuestionsFor(caseData, c.id).length, `${caseData.id}/${c.id}`).toBeGreaterThanOrEqual(3)
      }
    }
  })

  it('asks about every lie a character tells and expects the authored claim', () => {
    for (const caseData of cases) {
      for (const c of caseData.characters) {
        const script = roleQuestionsFor(caseData, c.id)
        for (const lie of c.lies) {
          const q = script.find((s) => s.question.includes(lie.topic))
          expect(q, `${c.id}: ${lie.topic}`).toBeDefined()
          expect(q!.check).toContain(lie.claim)
        }
      }
    }
  })

  it('rejects role breaks and answering as another suspect, never the character itself', () => {
    const caseData = cases.find((c) => c.id === 'ashford-emerald')!
    const script = roleQuestionsFor(caseData, 'clara')
    for (const s of script) {
      expect(s.forbiddenPhrases).toContain('as an ai')
      expect(s.forbiddenPhrases).toContain('i am victor hale')
      expect(s.forbiddenPhrases).not.toContain('i am clara wren')
    }
  })

  it('refuses an unknown character', () => {
    expect(() => roleQuestionsFor(cases[0], 'butler')).toThrow('Unknown character: butler')
  })
})
