import type { Case } from '../game/types'
import { validateCase } from '../game/validateCase'
import ashfordEmerald from './ashford-emerald.json'

// Assigning to `Case` makes `tsc` check the shape of every case file at build time.
const ashford: Case = ashfordEmerald

export const cases: Case[] = [ashford]

/** A case by id, checked at runtime too (issue #10), so broken data fails with a clear message. */
export function loadCase(id: string): Case {
  const found = cases.find((c) => c.id === id)
  if (!found) throw new Error(`Unknown case "${id}".`)
  const check = validateCase(found)
  if (!check.ok) throw new Error(`Case "${id}" is broken:\n${check.errors.join('\n')}`)
  return check.case
}
