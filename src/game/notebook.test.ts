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

  it('names the evidence that actually breaks each lie', () => {
    const caseData = loadCase('ashford-emerald')
    const entries = notebookContradictions(caseData)
    const byLie = (claimPart: string) => entries.find((e) => e.statement.includes(claimPart))!
    // Daniel's garden alibi falls with the footprints, his money lie only with the IOU letter.
    expect(byLie('garden the whole time').contradictedBy).toBe('footprints')
    expect(byLie('perfectly fine').contradictedBy).toBe('iou_letter')
  })

  it('leaves the evidence empty for a lie that no evidence breaks', () => {
    const entries = notebookContradictions(loadCase('ashford-emerald'))
    const victorAlibi = entries.find((e) => e.character === 'victor' && e.statement.includes('library'))!
    expect(victorAlibi.contradictedBy).toBeNull()
  })
})
