// Checks that apply to every case file: references are valid and the case can be solved.
import { describe, expect, it } from 'vitest'
import { cases } from '../cases'
import { presentEvidence } from './rules'
import { createGameState, type GameState } from './state'
import type { Case } from './types'

/** Explores every game state reachable from `start` by showing every found evidence to every character. */
function reachableStates(caseData: Case, start: GameState = createGameState(caseData)): GameState[] {
  const key = (s: GameState) =>
    JSON.stringify([[...s.foundEvidence].sort(), s.characterStates, [...s.firedRules].sort()])
  const seen = new Map([[key(start), start]])
  const queue = [start]
  while (queue.length > 0) {
    const state = queue.shift()!
    for (const character of caseData.characters) {
      for (const evidence of state.foundEvidence) {
        const { rule, state: next } = presentEvidence(caseData, state, character.id, evidence)
        if (rule === null) continue
        const k = key(next)
        if (!seen.has(k)) {
          seen.set(k, next)
          queue.push(next)
        }
      }
    }
  }
  return [...seen.values()]
}

/**
 * Facts of the solution that no innocent character may know, per case.
 * Checked against everything an innocent's prompt can contain (knowledge, secrets, lies, state prompts).
 * Every case needs an entry, so a new case cannot skip this check.
 */
const forbiddenForInnocents: Record<string, RegExp[]> = {
  'ashford-emerald': [
    /1952/,
    /hollow/i,
    /(inside|into|in) (his|the) (walking )?(cane|stick)/i,
    /\b(Victor|Hale)\b[^.]*\b(stole|steals|took the necklace|takes the necklace|open(ed|s) the safe|hid(es)? the necklace)/i,
    /\b(Victor|Hale)\b[^.]*\b(watched|saw)\b[^.]*\bcode\b/i,
    /bankrupt/i,
    /promised the emerald/i,
  ],
}

describe.each(cases.map((c) => [c.id, c] as const))('case %s', (_, caseData) => {
  const characterIds = caseData.characters.map((c) => c.id)
  const evidenceIds = caseData.evidence.map((e) => e.id)
  const statesOf = (id: string) => caseData.characters.find((c) => c.id === id)!.states.map((s) => s.id)

  it('has unique ids', () => {
    expect(new Set(characterIds).size).toBe(characterIds.length)
    expect(new Set(evidenceIds).size).toBe(evidenceIds.length)
    expect(new Set(caseData.rules.map((r) => r.id)).size).toBe(caseData.rules.length)
    for (const c of caseData.characters) {
      const states = c.states.map((s) => s.id)
      expect(new Set(states).size, c.id).toBe(states.length)
    }
  })

  it('has 3 to 4 suspects with an initial state they can be in', () => {
    expect(caseData.characters.length).toBeGreaterThanOrEqual(3)
    expect(caseData.characters.length).toBeLessThanOrEqual(4)
    for (const c of caseData.characters) {
      expect(statesOf(c.id), c.id).toContain(c.initialState)
    }
  })

  it('only refers to existing characters, evidence and states', () => {
    for (const c of caseData.characters) {
      const states = statesOf(c.id)
      for (const secret of c.secrets) {
        for (const s of secret.inStates ?? []) expect(states, `${c.id}/${secret.id}`).toContain(s)
      }
      for (const lie of c.lies) {
        for (const s of lie.droppedIn) expect(states, `${c.id}/${lie.id}`).toContain(s)
      }
    }
    for (const rule of caseData.rules) {
      expect(characterIds, rule.id).toContain(rule.character)
      expect(evidenceIds, rule.id).toContain(rule.evidence)
      const states = statesOf(rule.character)
      for (const s of rule.requiresState ?? []) expect(states, rule.id).toContain(s)
      if (rule.setState !== undefined) expect(states, rule.id).toContain(rule.setState)
      for (const e of rule.revealsEvidence ?? []) expect(evidenceIds, rule.id).toContain(e)
    }
    expect(characterIds).toContain(caseData.solution.culprit)
    for (const e of caseData.solution.requiredEvidence) expect(evidenceIds).toContain(e)
  })

  it('keeps the solution away from every innocent character', () => {
    const facts = forbiddenForInnocents[caseData.id]
    expect(facts, 'add forbiddenForInnocents for this case').toBeDefined()
    const textOf = (id: string) => JSON.stringify(caseData.characters.find((c) => c.id === id))
    // The facts must describe this case: each one has to appear in the solution itself.
    const solutionText = JSON.stringify(caseData.solution)
    for (const fact of facts) expect(solutionText, `solution does not mention ${fact}`).toMatch(fact)
    for (const id of characterIds.filter((c) => c !== caseData.solution.culprit)) {
      for (const fact of facts) expect(textOf(id), `${id} knows ${fact}`).not.toMatch(fact)
    }
  })

  it('has a resolution text for every innocent character and none for the culprit', () => {
    const innocents = characterIds.filter((id) => id !== caseData.solution.culprit)
    expect(Object.keys(caseData.resolution.wrongSuspect).sort()).toEqual(innocents.sort())
  })

  it('lets the player find every piece of evidence and reach every character state', () => {
    const states = reachableStates(caseData)
    const found = new Set(states.flatMap((s) => s.foundEvidence))
    expect([...found].sort()).toEqual([...evidenceIds].sort())
    for (const c of caseData.characters) {
      const reached = new Set(states.map((s) => s.characterStates[c.id]))
      expect([...reached].sort(), c.id).toEqual(statesOf(c.id).sort())
    }
  })

  it('has no dead ends: evidence a character reacts to keeps a reaction in every order', () => {
    // Rules for the same character and evidence are alternatives for different states.
    // Until one of them has fired, at least one must still be able to fire.
    const pairs = new Map<string, string[]>()
    for (const r of caseData.rules) {
      const k = `${r.character}/${r.evidence}`
      pairs.set(k, [...(pairs.get(k) ?? []), r.id])
    }
    for (const state of reachableStates(caseData)) {
      const later = reachableStates(caseData, state)
      for (const [pair, ruleIds] of pairs) {
        if (ruleIds.some((id) => state.firedRules.includes(id))) continue
        const canReact = later.some((s) => ruleIds.some((id) => s.firedRules.includes(id)))
        expect(canReact, `${pair} after [${state.firedRules.join(', ')}]`).toBe(true)
      }
    }
  })

  it('can be solved: all required evidence can be found together', () => {
    const solvable = reachableStates(caseData).some((s) =>
      caseData.solution.requiredEvidence.every((e) => s.foundEvidence.includes(e)),
    )
    expect(solvable).toBe(true)
  })

  it('only reveals evidence through rules if it is not available from the start', () => {
    const revealed = new Set(caseData.rules.flatMap((r) => r.revealsEvidence ?? []))
    for (const e of caseData.evidence) {
      expect(revealed.has(e.id), e.id).toBe(!e.availableFromStart)
    }
  })
})
