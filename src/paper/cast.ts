// Paper-art puppets cut from the generated character sheets (design/figuren).
// Each expression has a head (everything except the jaw) and a jaw that drops while the character talks;
// the dark mouth piece sits behind both.
import type { Expression } from '../character/types'
import type { CharacterId } from '../game/types'

export interface PaperCharacter {
  /** Size of every picture of this character, in pixels; all pictures stack at the same origin. */
  width: number
  height: number
  heads: Record<Expression, string>
  jaws: Record<Expression, string>
  mouth: string
  /** How far the jaw drops when talking, in picture pixels. */
  jawDrop: number
}

const files = import.meta.glob('../assets/paper/*/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const url = (id: string, name: string) => {
  const found = files[`../assets/paper/${id}/${name}.webp`]
  if (!found) throw new Error(`Missing paper art: ${id}/${name}.webp`)
  return found
}

const EXPRESSIONS: Expression[] = ['neutral', 'nervous', 'angry', 'caught']

function character(id: string, width: number, height: number): PaperCharacter {
  const per = (part: string) =>
    Object.fromEntries(EXPRESSIONS.map((e) => [e, url(id, `${e}-${part}`)])) as Record<Expression, string>
  return { width, height, heads: per('head'), jaws: per('jaw'), mouth: url(id, 'mouth'), jawDrop: 10 }
}

/** Paper art for the suspects of "The Ashford Emerald", by character id. */
export const paperCast: Record<CharacterId, PaperCharacter> = {
  victor: character('victor', 468, 652),
  daniel: character('daniel', 417, 763),
  clara: character('clara', 433, 794),
  sophie: character('sophie', 402, 736),
}

export const stageArt = {
  width: 1672,
  height: 941,
  back: url('stage', 'back'),
  front: url('stage', 'front'),
}
