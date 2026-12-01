import { useId } from 'react'
import { Puppet } from '../character/Puppet'
import type { CharacterLook, Expression, PuppetState } from '../character/types'
import { Ashtray } from './props/Ashtray'
import { CoffeeCup } from './props/CoffeeCup'
import { useAmbient } from './ambient'
import type { TableTime } from './tableTime'
import './scene.css'

export interface InterrogationSceneProps {
  look: CharacterLook
  expression: Expression
  state: PuppetState
  blinking: boolean
  table: TableTime
}

const EDGE = '#FFF8EC'
const RAIN = [
  [445, 40],
  [470, 80],
  [497, 55],
  [522, 95],
  [545, 60],
  [458, 120],
  [510, 130],
] as const

/** The paper stage, back to front: wall, window, lamp, suspect, table with props. */
export function InterrogationScene({ look, expression, state, blinking, table }: InterrogationSceneProps) {
  const { ambient } = useAmbient()
  const clipId = useId()

  return (
    <div className={ambient ? 'scene' : 'scene no-ambient'}>
      <svg viewBox="0 0 640 250" role="img" aria-label="Interrogation room">
        <rect width="640" height="250" fill="var(--wall)" />
        <path
          d="M0 0 H640 V30 L610 36 L560 28 L500 38 L430 30 L360 40 L290 31 L220 39 L150 29 L80 37 L0 30Z"
          fill="var(--wall-dark)"
        />

        <g className="scene__window">
          <rect x="430" y="50" width="130" height="110" fill="#141820" stroke={EDGE} strokeWidth="3" />
          <clipPath id={clipId}>
            <rect x="433" y="53" width="124" height="104" />
          </clipPath>
          <g clipPath={`url(#${clipId})`} fill="#5B7287">
            <g className="scene__rain">
              {RAIN.map(([x, y]) => (
                <rect key={`${x}-${y}`} x={x} y={y} width="2" height="18" />
              ))}
            </g>
          </g>
          <rect x="493" y="50" width="4" height="110" fill={EDGE} />
          <rect x="430" y="103" width="130" height="4" fill={EDGE} />
        </g>

        <g className="scene__lamp">
          <rect x="219" y="0" width="2" height="34" fill="var(--dialog)" />
          <polygon points="200,34 240,34 250,56 190,56" fill="#2E2A28" stroke={EDGE} strokeWidth="2" />
          <polygon points="190,56 250,56 330,250 110,250" fill="var(--lamp)" opacity="0.14" />
        </g>

        <Puppet
          look={look}
          expression={expression}
          state={state}
          blinking={blinking}
          x={150}
          y={70}
          width={150}
          height={180}
        />

        <polygon points="40,212 600,206 640,250 0,250" fill="var(--table)" stroke={EDGE} strokeWidth="3" />
        <g transform="rotate(-6 330 222)">
          <rect x="300" y="208" width="58" height="34" fill="var(--paper)" stroke={EDGE} strokeWidth="2" />
          <rect x="306" y="214" width="46" height="16" fill="#8C7A55" />
        </g>
        <g transform="rotate(4 400 224)">
          <rect x="380" y="210" width="44" height="30" fill="#D8C9A8" />
          <rect x="386" y="216" width="30" height="3" fill="#6B5B40" />
          <rect x="386" y="223" width="22" height="3" fill="#6B5B40" />
        </g>

        <g transform="translate(110 226) scale(0.5)">
          <Ashtray butts={table.butts} cigaretteLeft={table.cigaretteLeft} />
        </g>
        <g transform="translate(530 236) scale(0.5)">
          <CoffeeCup level={table.coffeeLevel} steaming={table.steaming} />
        </g>
      </svg>
    </div>
  )
}
