import type { CSSProperties } from 'react'
import type { CharacterLook, Expression, PuppetState } from './types'
import { resolvePart } from './parts'

export interface PuppetProps {
  look: CharacterLook
  expression: Expression
  state: PuppetState
  blinking: boolean
}

/** A paper puppet assembled from the parts kit. */
export function Puppet({ look, expression, state, blinking }: PuppetProps) {
  const Body = resolvePart('body', look.body)
  const Head = resolvePart('head', look.head)
  const Hair = resolvePart('hair', look.hair)
  const Eyes = resolvePart('eyes', look.eyes)
  const Brows = resolvePart('brows', 'default')
  const Jaw = resolvePart('jaw', look.jaw)
  const parts = { expression, blinking }
  const style = {
    '--skin': look.colors.skin,
    '--hair': look.colors.hair,
    '--clothes': look.colors.clothes,
    '--accent': look.colors.accent,
  } as CSSProperties

  return (
    <svg
      className="puppet"
      viewBox="0 0 200 240"
      data-state={state}
      data-expression={expression}
      style={style}
      aria-hidden="true"
    >
      <g className="puppet__figure">
        <Body {...parts} />
        <rect x="66" y="128" width="68" height="18" fill="#3B1F1F" />
        <Head {...parts} />
        <Hair {...parts} />
        <Eyes {...parts} />
        <Brows {...parts} />
        {look.accessories.map((id) => {
          const Accessory = resolvePart('accessory', id)
          return <Accessory key={id} {...parts} />
        })}
        <g className="puppet__jaw">
          <Jaw {...parts} />
        </g>
        <path className="puppet__sweat" d="M154 84 Q148 96 154 99 Q160 96 154 84Z" fill="#7FB3D0" />
      </g>
      <g className="puppet__bang">
        <circle cx="174" cy="50" r="16" fill="#FFF8EC" />
        <text x="174" y="57" textAnchor="middle" fontSize="20" fill="#8E2A1E" fontFamily="sans-serif">
          !
        </text>
      </g>
    </svg>
  )
}
