import type { PartSet } from '../types'
import { edge } from './edge'

export const jaws: PartSet = {
  default: () => <polygon points="57,135 145,132 138,162 64,164" fill="var(--skin)" {...edge} />,
  narrow: () => <polygon points="62,135 140,132 130,158 72,160" fill="var(--skin)" {...edge} />,
}
