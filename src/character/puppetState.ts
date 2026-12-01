import type { StreamPhase } from '../dialog/useStreamedText'
import type { PuppetState } from './types'

/** The puppet's animation state, decided by code from the text stream and game events. */
export function toPuppetState(phase: StreamPhase, shocked: boolean): PuppetState {
  if (shocked) return 'shock'
  if (phase === 'thinking' || phase === 'talking') return phase
  return 'idle'
}
