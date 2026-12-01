// Characters keep what they admitted: every state they reached adds to their prompt, in order.
import { describe, expect, it } from 'vitest'
import { cases } from '../cases'
import { presentEvidence } from './rules'
import { createGameState, statePrompts, type GameState } from './state'

const caseData = cases.find((c) => c.id === 'ashford-emerald')!
const promptOf = (characterId: string, stateId: string) =>
  caseData.characters.find((c) => c.id === characterId)!.states.find((s) => s.id === stateId)!.prompt

function play(steps: [character: string, evidence: string][]): GameState {
  let state = createGameState(caseData)
  for (const [character, evidence] of steps) state = presentEvidence(caseData, state, character, evidence).state
  return state
}

describe('reached states and state prompts', () => {
  it('starts with only the initial state and no extra prompt', () => {
    const state = createGameState(caseData)
    expect(state.reachedStates.daniel).toEqual(['default'])
    expect(statePrompts(caseData, state, 'daniel')).toEqual([])
  })

  it('keeps Daniel’s study admission after he admits his debts', () => {
    const state = play([
      ['daniel', 'footprints'],
      ['daniel', 'iou_letter'],
    ])
    expect(state.reachedStates.daniel).toEqual(['default', 'admits_study', 'admits_debt'])
    expect(statePrompts(caseData, state, 'daniel')).toEqual([
      promptOf('daniel', 'admits_study'),
      promptOf('daniel', 'admits_debt'),
    ])
  })

  it('keeps Victor’s cufflink story after the email', () => {
    const state = play([
      ['victor', 'cufflink'],
      ['clara', 'cufflink'],
      ['victor', 'buyer_email'],
    ])
    expect(statePrompts(caseData, state, 'victor')).toEqual([
      promptOf('victor', 'explains_cufflink'),
      promptOf('victor', 'explains_email'),
    ])
  })

  it('does not touch other characters', () => {
    const state = play([['daniel', 'footprints']])
    expect(state.reachedStates.clara).toEqual(['default'])
  })
})
