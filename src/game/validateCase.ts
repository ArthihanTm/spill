// Runtime check of a case file (issue #10). The TypeScript types check cases bundled at build time;
// this also catches broken data that arrives at runtime and names every problem it finds.
import type { Case } from './types'

export type CaseCheck = { ok: true; case: Case; errors: [] } | { ok: false; errors: string[] }

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)

export function validateCase(data: unknown): CaseCheck {
  if (!isObj(data)) return { ok: false, errors: ['Case must be an object.'] }
  const errors: string[] = []

  const str = (o: Obj, key: string, at: string) => {
    if (typeof o[key] !== 'string') errors.push(`${at}${key}: expected a string.`)
  }
  const list = (o: Obj, key: string, at: string): unknown[] => {
    if (Array.isArray(o[key])) return o[key] as unknown[]
    errors.push(`${at}${key}: expected a list.`)
    return []
  }
  const objects = (o: Obj, key: string, at: string): Obj[] =>
    list(o, key, at).filter((item, i) => {
      if (isObj(item)) return true
      errors.push(`${at}${key}[${i}]: expected an object.`)
      return false
    }) as Obj[]
  const unique = (items: Obj[], at: string) => {
    const seen = new Set<unknown>()
    for (const item of items) {
      if (seen.has(item.id)) errors.push(`${at}: id "${String(item.id)}" is used twice.`)
      seen.add(item.id)
    }
  }

  str(data, 'id', '')
  str(data, 'title', '')
  if (!isObj(data.intro)) errors.push('intro: expected an object.')
  else for (const k of ['setting', 'crime', 'task']) str(data.intro, k, 'intro.')

  const characters = objects(data, 'characters', '')
  const evidence = objects(data, 'evidence', '')
  const rules = objects(data, 'rules', '')
  unique(characters, 'characters')
  unique(evidence, 'evidence')
  unique(rules, 'rules')

  const statesOf = new Map<unknown, Set<unknown>>()
  characters.forEach((c, i) => {
    const at = `characters[${i}] (${String(c.id)}).`
    for (const k of ['id', 'name', 'role', 'description', 'personality', 'speechStyle', 'behaviour', 'initialState'])
      str(c, k, at)
    for (const k of ['knowledge', 'secrets', 'lies']) list(c, k, at)
    const states = objects(c, 'states', at)
    statesOf.set(c.id, new Set(states.map((s) => s.id)))
    if (typeof c.initialState === 'string' && !statesOf.get(c.id)!.has(c.initialState))
      errors.push(`${at}initialState: no state "${c.initialState}".`)
  })
  evidence.forEach((e, i) => {
    for (const k of ['id', 'name', 'description', 'location']) str(e, k, `evidence[${i}].`)
    if (typeof e.availableFromStart !== 'boolean') errors.push(`evidence[${i}].availableFromStart: expected true or false.`)
  })

  const evidenceIds = new Set(evidence.map((e) => e.id))
  rules.forEach((r, i) => {
    const at = `rules[${i}] (${String(r.id)})`
    const states = statesOf.get(r.character)
    if (!states) errors.push(`${at}: unknown character "${String(r.character)}".`)
    if (!evidenceIds.has(r.evidence)) errors.push(`${at}: unknown evidence "${String(r.evidence)}".`)
    const needed = [...((r.requiresState as unknown[]) ?? []), ...(r.setState === undefined ? [] : [r.setState])]
    for (const s of needed) if (states && !states.has(s)) errors.push(`${at}: ${String(r.character)} has no state "${String(s)}".`)
    for (const e of (r.revealsEvidence as unknown[]) ?? [])
      if (!evidenceIds.has(e)) errors.push(`${at}: unknown evidence "${String(e)}".`)
  })

  if (!isObj(data.solution)) errors.push('solution: expected an object.')
  else {
    if (!statesOf.has(data.solution.culprit))
      errors.push(`solution.culprit: unknown character "${String(data.solution.culprit)}".`)
    for (const e of list(data.solution, 'requiredEvidence', 'solution.'))
      if (!evidenceIds.has(e)) errors.push(`solution.requiredEvidence: unknown evidence "${String(e)}".`)
  }
  if (!isObj(data.resolution)) errors.push('resolution: expected an object.')
  else if (!isObj(data.resolution.wrongSuspect)) errors.push('resolution.wrongSuspect: expected an object.')
  else
    for (const id of Object.keys(data.resolution.wrongSuspect))
      if (!statesOf.has(id)) errors.push(`resolution.wrongSuspect: unknown character "${id}".`)

  return errors.length === 0 ? { ok: true, case: data as unknown as Case, errors: [] } : { ok: false, errors }
}
