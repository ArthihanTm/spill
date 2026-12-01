import type { Part, PartKind, PartSet } from '../types'
import { bodies } from './body'
import { heads } from './head'
import { hairs } from './hair'
import { eyes } from './eyes'
import { brows } from './brows'
import { jaws } from './jaw'
import { accessories } from './accessories'

export const partRegistry: Record<PartKind, PartSet> = {
  body: bodies,
  head: heads,
  hair: hairs,
  eyes,
  brows,
  jaw: jaws,
  accessory: accessories,
}

const warned = new Set<string>()

/** Looks up a part variant; an unknown id (typo in the case JSON) falls back to the default. */
export function resolvePart(kind: PartKind, id: string): Part {
  const set = partRegistry[kind]
  const part = Object.hasOwn(set, id) ? set[id] : undefined
  if (part) return part
  const key = `${kind}:${id}`
  if (!warned.has(key)) {
    warned.add(key)
    console.warn(`Unknown ${kind} "${id}", using default`)
  }
  return set.default
}
