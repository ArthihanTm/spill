/** What the interrogation table shows after a number of questions. */
export interface TableTime {
  /** Remaining length of the burning cigarette, 1 = fresh. */
  cigaretteLeft: number
  /** Butts lying in the ashtray. */
  butts: number
  /** Coffee left in the cup, 1 = full. */
  coffeeLevel: number
  steaming: boolean
}

const QUESTIONS_PER_CIGARETTE = 6
const START_BUTTS = 2
const MAX_BUTTS = 8

export function tableTime(questionsAsked: number): TableTime {
  const q = Number.isFinite(questionsAsked) ? Math.max(0, Math.floor(questionsAsked)) : 0
  return {
    cigaretteLeft: 1 - (q % QUESTIONS_PER_CIGARETTE) / QUESTIONS_PER_CIGARETTE,
    butts: Math.min(START_BUTTS + Math.floor(q / QUESTIONS_PER_CIGARETTE), MAX_BUTTS),
    coffeeLevel: Math.max(1 - 0.1 * q, 0.1),
    steaming: q < 4,
  }
}
