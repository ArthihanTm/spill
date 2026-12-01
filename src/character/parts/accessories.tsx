import type { PartSet } from '../types'
import { edge } from './edge'

export const accessories: PartSet = {
  default: () => <g />,
  earring: () => <circle cx="56" cy="132" r="5" fill="var(--accent)" {...edge} strokeWidth={2} />,
}
