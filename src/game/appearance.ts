// How a character looks on stage: the puppet's parts and its face in each state.
// Cases may leave both out; then these defaults keep every suspect distinct.
import type { CharacterLook, Expression } from '../character/types'
import type { Case, Character, CharacterId, StateId } from './types'

const EXPRESSIONS: readonly string[] = ['neutral', 'nervous', 'angry', 'caught'] satisfies Expression[]

/** Distinct default looks, used in the order the characters appear in the case. */
const DEFAULT_LOOKS: CharacterLook[] = [
  {
    body: 'coat',
    head: 'default',
    hair: 'default',
    eyes: 'default',
    jaw: 'default',
    accessories: [],
    colors: { skin: '#E8B98F', hair: '#6B4A2E', clothes: '#3F5A7A', accent: '#C9A227' },
  },
  {
    body: 'default',
    head: 'default',
    hair: 'bob',
    eyes: 'round',
    jaw: 'narrow',
    accessories: ['earring'],
    colors: { skin: '#F0C9A8', hair: '#8A8580', clothes: '#4A3B30', accent: '#EFE6D2' },
  },
  {
    body: 'coat',
    head: 'long',
    hair: 'fedora',
    eyes: 'default',
    jaw: 'default',
    accessories: [],
    colors: { skin: '#D9A77C', hair: '#2B2118', clothes: '#3A3027', accent: '#8E2A1E' },
  },
  {
    body: 'default',
    head: 'default',
    hair: 'bob',
    eyes: 'round',
    jaw: 'narrow',
    accessories: [],
    colors: { skin: '#C99366', hair: '#1B1714', clothes: '#6B3D5A', accent: '#D4A72C' },
  },
]

export function lookFor(caseData: Case, characterId: CharacterId): CharacterLook {
  const index = caseData.characters.findIndex((c) => c.id === characterId)
  if (index === -1) throw new Error(`Unknown character: ${characterId}`)
  return caseData.characters[index].look ?? DEFAULT_LOOKS[index % DEFAULT_LOOKS.length]
}

export function expressionFor(character: Character, stateId: StateId): Expression {
  const written = character.states.find((s) => s.id === stateId)?.expression
  if (written !== undefined) return EXPRESSIONS.includes(written) ? (written as Expression) : 'neutral'
  return stateId === character.initialState ? 'neutral' : 'nervous'
}
