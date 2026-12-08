// Format of a case file (src/cases/*.json). See docs/fall-format.md for the explanation.
//
// The types avoid string-literal unions on purpose: an imported JSON file can then be assigned
// to `Case` directly, so `tsc` already checks the shape of every case file at build time.

import type { CharacterLook } from '../character/types'

export type CharacterId = string
export type EvidenceId = string
export type StateId = string

export interface Case {
  /** Unique, URL-friendly id, e.g. "ashford-emerald". */
  id: string
  title: string
  intro: CaseIntro
  characters: Character[]
  evidence: Evidence[]
  rules: EvidenceRule[]
  solution: Solution
  resolution: Resolution
}

/** Shown to the player on the start screen. Must not give away the solution. */
export interface CaseIntro {
  setting: string
  crime: string
  task: string
}

export interface Character {
  id: CharacterId
  name: string
  /** Short label for the suspect overview, e.g. "Housekeeper". */
  role: string
  age: number
  /** Public description shown to the player. */
  description: string

  // How the character talks and acts. Used in the prompt only.
  personality: string
  speechStyle: string
  behaviour: string

  /** Facts the character knows and shares when asked. Only their own knowledge, nothing else. */
  knowledge: string[]
  secrets: Secret[]
  lies: Lie[]

  /** State the character starts in. Must be one of `states`. */
  initialState: StateId
  states: CharacterState[]

  /**
   * Optional look of the paper puppet (see CharacterLook in src/character/types.ts and the design spec).
   * Without it the game picks a default look.
   */
  look?: CharacterLook
}

/**
 * Something the character knows but does not volunteer.
 * - `askedAbout`: revealed when the player asks about this topic directly.
 * - `inStates`: revealed once the character is in one of these states (changed by evidence).
 * - neither: never revealed during the interrogation (e.g. the culprit's guilt).
 */
export interface Secret {
  id: string
  fact: string
  askedAbout?: string
  inStates?: StateId[]
}

/** A false statement the character makes about `topic` until they reach one of `droppedIn`. */
export interface Lie {
  id: string
  topic: string
  claim: string
  truth: string
  droppedIn: StateId[]
}

export interface CharacterState {
  id: StateId
  /** For authors: what this state means. */
  description: string
  /** Added to the character's prompt once they reach this state, and kept after later states (see `statePrompts`). Empty for the initial state. */
  prompt: string
  /**
   * Optional face of the puppet in this state: "neutral", "nervous", "angry" or "caught".
   * Without it: neutral in the initial state, nervous in every later one.
   */
  expression?: string
}

export interface Evidence {
  id: EvidenceId
  name: string
  description: string
  /** Where it was found. Shown to the player. */
  location: string
  /** true: the player has it from the start. false: a rule reveals it. */
  availableFromStart: boolean
}

/**
 * What happens when the player shows `evidence` to `character`.
 * Decided by code, never by the model.
 */
export interface EvidenceRule {
  id: string
  evidence: EvidenceId
  character: CharacterId
  /** The rule only fires if the character is in one of these states. Omit for "any state". */
  requiresState?: StateId[]
  /** New state of the character. */
  setState?: StateId
  /** Evidence the player receives. */
  revealsEvidence?: EvidenceId[]
  /** Short narration shown in the chat, e.g. "Daniel goes pale." */
  reaction: string
}

export interface Solution {
  culprit: CharacterId
  /** Evidence the player must present together with the accusation to win. */
  requiredEvidence: EvidenceId[]
  motive: string
  method: string
  timeline: TimelineEntry[]
}

export interface TimelineEntry {
  time: string
  event: string
}

export interface Resolution {
  /** Right culprit with all required evidence. */
  solved: string
  /** Right culprit, but required evidence missing. */
  insufficientEvidence: string
  /** Wrong culprit. One text per innocent character. */
  wrongSuspect: Record<CharacterId, string>
}
