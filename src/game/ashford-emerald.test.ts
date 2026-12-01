// Tests for the first case: every evidence has the intended effect on the right character.
import { describe, expect, it } from 'vitest'
import { cases } from '../cases'
import { accuse } from './accusation'
import { presentEvidence } from './rules'
import { createGameState, type GameState } from './state'

const caseData = cases.find((c) => c.id === 'ashford-emerald')!

/** Shows several pieces of evidence in order and returns the final state. */
function play(steps: [character: string, evidence: string][], state = createGameState(caseData)): GameState {
  for (const [character, evidence] of steps) {
    state = presentEvidence(caseData, state, character, evidence).state
  }
  return state
}

describe('start of the game', () => {
  it('starts with the crime scene evidence and everyone in the default state', () => {
    const state = createGameState(caseData)
    expect(state.foundEvidence).toEqual(['cufflink', 'footprints', 'empty_safe'])
    expect(state.characterStates).toEqual({
      daniel: 'default',
      clara: 'default',
      victor: 'default',
      sophie: 'default',
    })
    expect(state.accusation).toBeNull()
  })

  it('does not allow showing evidence that has not been found yet', () => {
    expect(() => presentEvidence(caseData, createGameState(caseData), 'victor', 'buyer_email')).toThrow()
  })
})

describe('evidence rules', () => {
  it('footprints -> Daniel admits the study visit and hands over the IOU letter', () => {
    const r = presentEvidence(caseData, createGameState(caseData), 'daniel', 'footprints')
    expect(r.rule?.id).toBe('daniel_footprints')
    expect(r.newCharacterState).toBe('admits_study')
    expect(r.newEvidence).toEqual(['iou_letter'])
  })

  it('IOU letter -> Daniel admits his debts and shows the call log', () => {
    const state = play([['daniel', 'footprints']])
    const r = presentEvidence(caseData, state, 'daniel', 'iou_letter')
    expect(r.rule?.id).toBe('daniel_iou')
    expect(r.newCharacterState).toBe('admits_debt')
    expect(r.newEvidence).toEqual(['phone_log'])
  })

  it('cufflink -> Clara hands over the torn email', () => {
    const r = presentEvidence(caseData, createGameState(caseData), 'clara', 'cufflink')
    expect(r.rule?.id).toBe('clara_cufflink')
    expect(r.newCharacterState).toBe('helpful')
    expect(r.newEvidence).toEqual(['buyer_email'])
  })

  it('cufflink -> Victor explains it with the afternoon story, no new evidence', () => {
    const r = presentEvidence(caseData, createGameState(caseData), 'victor', 'cufflink')
    expect(r.rule?.id).toBe('victor_cufflink')
    expect(r.newCharacterState).toBe('explains_cufflink')
    expect(r.newEvidence).toEqual([])
  })

  it('torn email -> Victor gets nervous, also after the cufflink', () => {
    const before = play([['clara', 'cufflink']])
    expect(presentEvidence(caseData, before, 'victor', 'buyer_email').newCharacterState).toBe('explains_email')

    const afterCufflink = play([['victor', 'cufflink']], before)
    const r = presentEvidence(caseData, afterCufflink, 'victor', 'buyer_email')
    expect(r.rule?.id).toBe('victor_email')
    expect(r.newCharacterState).toBe('explains_email')
  })

  it('cufflink after the email: Victor admits it but stays nervous, no way back to the calm story', () => {
    const state = play([
      ['clara', 'cufflink'],
      ['victor', 'buyer_email'],
    ])
    const r = presentEvidence(caseData, state, 'victor', 'cufflink')
    expect(r.rule?.id).toBe('victor_cufflink_late')
    expect(r.state.characterStates.victor).toBe('explains_both')
  })

  it('email after the cufflink: Victor gets nervous about the email', () => {
    const state = play([
      ['victor', 'cufflink'],
      ['clara', 'cufflink'],
    ])
    expect(state.characterStates.victor).toBe('explains_cufflink')
    const r = presentEvidence(caseData, state, 'victor', 'buyer_email')
    expect(r.state.characterStates.victor).toBe('explains_email')
  })

  it('footprints -> Sophie remembers the sounds in the hall', () => {
    const r = presentEvidence(caseData, createGameState(caseData), 'sophie', 'footprints')
    expect(r.rule?.id).toBe('sophie_footprints')
    expect(r.newCharacterState).toBe('remembers_hall')
  })

  it('does nothing for evidence without a rule', () => {
    const start = createGameState(caseData)
    for (const character of caseData.characters) {
      const r = presentEvidence(caseData, start, character.id, 'empty_safe')
      expect(r.rule, character.id).toBeNull()
      expect(r.state.characterStates).toEqual(start.characterStates)
      expect(r.state.foundEvidence).toEqual(start.foundEvidence)
    }
  })

  it('fires every rule only once', () => {
    const once = play([['daniel', 'footprints']])
    const twice = presentEvidence(caseData, once, 'daniel', 'footprints')
    expect(twice.rule).toBeNull()
    expect(twice.alreadyShown).toBe(true)
    expect(twice.state.foundEvidence.filter((e) => e === 'iou_letter')).toHaveLength(1)
  })

  it('remembers what was shown to whom, also without a rule', () => {
    const state = play([['clara', 'empty_safe']])
    expect(state.shown).toEqual([{ character: 'clara', evidence: 'empty_safe' }])
  })

  it('does not change the old state', () => {
    const start = createGameState(caseData)
    const copy = structuredClone(start)
    presentEvidence(caseData, start, 'daniel', 'footprints')
    expect(start).toEqual(copy)
  })
})

describe('accusation', () => {
  const withEmail = () => play([['clara', 'cufflink']])

  it('solved: Victor with cufflink and email', () => {
    const r = accuse(caseData, withEmail(), 'victor', ['cufflink', 'buyer_email'])
    expect(r.outcome).toBe('solved')
    expect(r.text).toBe(caseData.resolution.solved)
    expect(r.state.accusation?.outcome).toBe('solved')
  })

  it('extra evidence does not hurt', () => {
    const r = accuse(caseData, withEmail(), 'victor', ['cufflink', 'buyer_email', 'footprints', 'empty_safe'])
    expect(r.outcome).toBe('solved')
  })

  it('insufficient evidence: Victor with the cufflink only', () => {
    const r = accuse(caseData, createGameState(caseData), 'victor', ['cufflink'])
    expect(r.outcome).toBe('insufficient_evidence')
    expect(r.missingEvidence).toEqual(['buyer_email'])
    expect(r.text).toBe(caseData.resolution.insufficientEvidence)
  })

  it('wrong suspect: every innocent gets their own text, even with the right evidence', () => {
    for (const id of ['daniel', 'clara', 'sophie']) {
      const r = accuse(caseData, withEmail(), id, ['cufflink', 'buyer_email'])
      expect(r.outcome, id).toBe('wrong_suspect')
      expect(r.text, id).toBe(caseData.resolution.wrongSuspect[id])
    }
  })

  it('cannot present evidence that has not been found', () => {
    expect(() => accuse(caseData, createGameState(caseData), 'victor', ['cufflink', 'buyer_email'])).toThrow()
  })

  it('allows only one accusation and no more evidence after it', () => {
    const { state } = accuse(caseData, createGameState(caseData), 'daniel', [])
    expect(() => accuse(caseData, state, 'victor', ['cufflink'])).toThrow()
    expect(() => presentEvidence(caseData, state, 'clara', 'cufflink')).toThrow()
  })
})

describe('knowledge of the characters', () => {
  const promptText = (id: string) => JSON.stringify(caseData.characters.find((c) => c.id === id))

  it('no innocent character knows the safe code or where the necklace is', () => {
    for (const id of ['daniel', 'clara', 'sophie']) {
      const text = promptText(id)
      expect(text, id).not.toContain('1952')
      expect(text, id).not.toMatch(/hollow|inside his cane/i)
      expect(text, id).not.toMatch(/Victor (stole|took)|Hale (stole|took)/i)
    }
  })
})
