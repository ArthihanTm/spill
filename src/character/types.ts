import type { JSX } from 'react'

export type Expression = 'neutral' | 'nervous' | 'angry' | 'caught'

export type PuppetState = 'idle' | 'thinking' | 'talking' | 'shock'

/** How a character looks, as written in the case JSON. */
export interface CharacterLook {
  body: string
  head: string
  hair: string
  eyes: string
  jaw: string
  accessories: string[]
  colors: { skin: string; hair: string; clothes: string; accent: string }
}

export type PartKind = 'body' | 'head' | 'hair' | 'eyes' | 'brows' | 'jaw' | 'accessory'

export interface PartProps {
  expression: Expression
  blinking: boolean
}

/** One drawn variant of a part, on the shared 0 0 200 240 grid. */
export type Part = (props: PartProps) => JSX.Element

export type PartSet = { default: Part } & Record<string, Part>
