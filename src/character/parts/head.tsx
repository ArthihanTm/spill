import type { PartSet } from '../types'
import { edge } from './edge'

export const heads: PartSet = {
  default: () => <polygon points="60,60 140,57 145,134 57,137" fill="var(--skin)" {...edge} />,
  long: () => <polygon points="64,50 136,48 142,138 60,140" fill="var(--skin)" {...edge} />,
}
