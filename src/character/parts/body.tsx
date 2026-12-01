import type { PartSet } from '../types'
import { edge } from './edge'

export const bodies: PartSet = {
  default: () => <polygon points="30,240 55,170 145,170 170,240" fill="var(--clothes)" {...edge} />,
  coat: () => (
    <g>
      <polygon points="26,240 52,168 148,168 174,240" fill="var(--clothes)" {...edge} />
      <polygon points="80,168 100,206 120,168" fill="var(--skin)" {...edge} />
      <polyline points="74,168 100,214 126,168" fill="none" {...edge} />
    </g>
  ),
}
