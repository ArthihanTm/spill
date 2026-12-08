import { describe, it, expect } from 'vitest'
import { loadCase } from '../cases'
import { buildCharacterPrompt } from './prompt'
import { presentEvidence } from './rules'
import { createGameState, statePrompts, type GameState } from './state'
import { forbiddenFacts, reachableStates } from '../test/caseHelpers'

const caseData = loadCase('ashford-emerald')
const character = (id: string) => caseData.characters.find((c) => c.id === id)!

function play(steps: [string, string][]): GameState {
  let state = createGameState(caseData)
  for (const [c, e] of steps) state = presentEvidence(caseData, state, c, e).state
  return state
}

describe('buildCharacterPrompt', () => {
  it('sets up the role with name, role, personality, speech style and behaviour', () => {
    const p = buildCharacterPrompt(caseData, createGameState(caseData), 'daniel')
    const d = character('daniel')
    expect(p).toMatch(/^You are playing a character in a detective game\./)
    for (const text of [d.name, d.role, d.description, d.personality, d.speechStyle, d.behaviour]) expect(p).toContain(text)
  })

  it('contains everything the character knows', () => {
    const p = buildCharacterPrompt(caseData, createGameState(caseData), 'daniel')
    for (const fact of character('daniel').knowledge) expect(p).toContain(fact)
  })

  it('leaves locked secrets out entirely and gives the lie instead of the truth', () => {
    const p = buildCharacterPrompt(caseData, createGameState(caseData), 'daniel')
    const [studyVisit, debt] = character('daniel').secrets
    const [gardenLie] = character('daniel').lies
    expect(p).not.toContain(studyVisit.fact)
    expect(p).not.toContain(debt.fact)
    expect(p).not.toContain(gardenLie.truth)
    expect(p).toContain(gardenLie.claim)
    expect(p).toContain(gardenLie.topic)
  })

  it('unlocks a secret, drops its lie and adds the state text once evidence moved the character', () => {
    const state = play([['daniel', 'footprints']])
    const p = buildCharacterPrompt(caseData, state, 'daniel')
    const [studyVisit, debt] = character('daniel').secrets
    const [gardenLie, moneyLie] = character('daniel').lies
    expect(p).toContain(studyVisit.fact)
    expect(p).not.toContain(gardenLie.claim)
    expect(p).not.toContain(debt.fact)
    expect(p).toContain(moneyLie.claim)
    for (const s of statePrompts(caseData, state, 'daniel')) expect(p).toContain(s)
  })

  it('offers a secret that is shared on direct questions only with that condition', () => {
    const p = buildCharacterPrompt(caseData, createGameState(caseData), 'sophie')
    const secret = character('sophie').secrets.find((s) => s.askedAbout)!
    expect(p).toContain(`Only if the detective asks you directly about ${secret.askedAbout}`)
    expect(p).toContain(secret.fact)
  })

  it('never puts a secret without unlock condition into the prompt, not even for the culprit', () => {
    for (const state of reachableStates(caseData)) {
      const p = buildCharacterPrompt(caseData, state, 'victor')
      for (const s of character('victor').secrets) expect(p).not.toContain(s.fact)
    }
  })

  it('never contains a solution fact or the resolution, for anyone, in any reachable state', () => {
    const facts = forbiddenFacts[caseData.id]
    const resolutionTexts = [
      caseData.solution.motive,
      caseData.solution.method,
      caseData.resolution.solved,
      caseData.resolution.insufficientEvidence,
      ...Object.values(caseData.resolution.wrongSuspect),
    ]
    for (const state of reachableStates(caseData)) {
      for (const c of caseData.characters) {
        const p = buildCharacterPrompt(caseData, state, c.id)
        for (const f of facts) expect(p, `${c.id}: ${f}`).not.toMatch(f)
        for (const t of resolutionTexts) expect(p, c.id).not.toContain(t)
      }
    }
  })

  it('keeps answers short, in English and in character', () => {
    const p = buildCharacterPrompt(caseData, createGameState(caseData), 'clara')
    expect(p).toContain('Answer in English')
    expect(p).toContain('1 to 3 sentences')
    expect(p).toContain('stay in character')
    expect(p).toContain('Never invent')
  })

  it('refuses an unknown character', () => {
    expect(() => buildCharacterPrompt(caseData, createGameState(caseData), 'butler')).toThrow('Unknown character: butler')
  })
})
