import type { PartSet } from '../types'
import { edge } from './edge'

export const hairs: PartSet = {
  default: () => <polygon points="56,68 66,42 134,40 146,64 136,72 100,58 64,74" fill="var(--hair)" {...edge} />,
  bob: () => (
    <polygon
      points="50,72 62,38 138,36 152,68 150,116 136,116 134,76 100,58 66,78 66,116 50,116"
      fill="var(--hair)"
      {...edge}
    />
  ),
  fedora: () => (
    <g>
      <polygon points="62,54 70,20 130,20 138,54" fill="var(--hair)" {...edge} />
      <rect x="63" y="42" width="74" height="9" fill="var(--accent)" />
      <polygon points="36,60 164,57 158,68 42,71" fill="var(--hair)" {...edge} />
    </g>
  ),
}
