import type { Expression, PuppetState } from '../character/types'
import { useAmbient } from '../scene/ambient'
import type { TableTime } from '../scene/tableTime'
import { stageArt, type PaperCharacter } from './cast'
import { PaperPuppet } from './PaperPuppet'
import '../scene/scene.css'
import '../scene/props/props.css'

export interface PaperStageProps {
  art: PaperCharacter
  expression: Expression
  state: PuppetState
  table: TableTime
}

/** Where the puppet sits on the stage picture, in stage pixels. */
const SEAT = { centreX: 800, bottomY: 905, scale: 0.72 }

/** The paper interrogation room: room picture, puppet behind the table, table with ashtray and cup in front. */
export function PaperStage({ art, expression, state, table }: PaperStageProps) {
  const { ambient } = useAmbient()
  const width = art.width * SEAT.scale
  const height = art.height * SEAT.scale

  return (
    <div className={ambient ? 'scene scene--paper' : 'scene scene--paper no-ambient'}>
      <svg viewBox={`0 0 ${stageArt.width} ${stageArt.height}`} role="img" aria-label="Interrogation room">
        <image className="scene__back" href={stageArt.back} width={stageArt.width} height={stageArt.height} />
        <PaperPuppet
          art={art}
          expression={expression}
          state={state}
          x={SEAT.centreX - width / 2}
          y={SEAT.bottomY - height}
          width={width}
          height={height}
        />
        <image className="scene__front" href={stageArt.front} width={stageArt.width} height={stageArt.height} />
        {table.steaming && (
          <g stroke="#E9E2D4" strokeWidth="5" strokeLinecap="round" fill="none">
            <path className="coffee__steam" d="M895 742 q-12 -18 0 -36 q12 -18 0 -36" />
            <path className="coffee__steam coffee__steam--late" d="M930 742 q12 -18 0 -36 q-12 -18 0 -36" />
          </g>
        )}
      </svg>
    </div>
  )
}
