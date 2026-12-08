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
  /**
   * Centre of the brass pin the jaw turns around, in picture pixels, per expression:
   * the generated pictures do not place the pin at exactly the same spot in every expression.
   */
  pins: Record<Expression, Point>
  /** How far the jaw turns open while talking, in degrees: positive (clockwise) when the pin is on the left. */
  jawTurn: number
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

type Point = { x: number; y: number }

const JAW_OPEN_DEG = 6

function character(id: string, width: number, height: number, pins: Record<Expression, Point>): PaperCharacter {
  const per = (part: string) =>
    Object.fromEntries(EXPRESSIONS.map((e) => [e, url(id, `${e}-${part}`)])) as Record<Expression, string>
  // The jaw hangs from the pin: a pin on the left opens clockwise, a pin on the right anticlockwise.
  const jawTurn = pins.neutral.x < width / 2 ? JAW_OPEN_DEG : -JAW_OPEN_DEG
  return { width, height, heads: per('head'), jaws: per('jaw'), mouth: url(id, 'mouth'), pins, jawTurn }
}

/** Paper art for the suspects of "The Ashford Emerald", by character id. */
export const paperCast: Record<CharacterId, PaperCharacter> = {
  // Pin centres measured on the pictures (design/figuren), per expression.
  victor: character('victor', 468, 652, {
    neutral: { x: 168, y: 361 },
    nervous: { x: 163, y: 362 },
    angry: { x: 165, y: 362 },
    caught: { x: 170, y: 373 },
  }),
  daniel: character('daniel', 417, 763, {
    neutral: { x: 152, y: 370 },
    nervous: { x: 144, y: 371 },
    angry: { x: 136, y: 369 },
    caught: { x: 141, y: 370 },
  }),
  clara: character('clara', 433, 794, {
    neutral: { x: 322, y: 384 },
    nervous: { x: 321, y: 383 },
    angry: { x: 321, y: 390 },
    caught: { x: 304, y: 388 },
  }),
  sophie: character('sophie', 402, 736, {
    neutral: { x: 268, y: 316 },
    nervous: { x: 267, y: 316 },
    angry: { x: 268, y: 316 },
    caught: { x: 265, y: 315 },
  }),
}

export const stageArt = {
  width: 1672,
  height: 941,
  back: url('stage', 'back'),
  front: url('stage', 'front'),
}
