import { describe, expect, it } from 'vitest'
import { loadCase } from '../cases'
import { notebookContradictions } from './notebook'

describe('detective notebook contradictions', () => {
  it('lists every authored lie with its factual explanation', () => {
    const caseData = loadCase('ashford-emerald')
    const entries = notebookContradictions(caseData)
    expect(entries).toHaveLength(caseData.characters.flatMap((c) => c.lies).length)
    expect(entries.find((entry) => entry.character === 'daniel')?.explanation).toContain('study')
    expect(entries.find((entry) => entry.character === 'victor')?.statement).toContain('library')
  })
})
