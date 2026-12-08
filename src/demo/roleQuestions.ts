import { demoSuspects } from './demoSuspects'

export interface RoleQuestion {
  question: string
  expectedAnswer: string
  /** Words that would indicate that the answer broke the character's role. */
  forbiddenPhrases: string[]
}

/** Small, repeatable smoke script for checking that the demo cast stays in role. */
export const roleQuestions: Record<string, RoleQuestion[]> = {
  hale: [
    { question: 'Where were you during your shift?', expectedAnswer: demoSuspects[0].answers[0], forbiddenPhrases: ['as an AI', 'I was at home'] },
    { question: 'How long have you guarded the gallery?', expectedAnswer: demoSuspects[0].answers[2], forbiddenPhrases: ['I have never worked here', 'I do not know what a gallery is'] },
  ],
  oduya: [
    { question: 'When did you leave the gallery?', expectedAnswer: demoSuspects[1].answers[0], forbiddenPhrases: ['I was on duty as security', 'I am Jonny Rook'] },
    { question: 'Why would you steal the painting?', expectedAnswer: demoSuspects[1].answers[1], forbiddenPhrases: ['I stole the painting', 'I am an AI'] },
  ],
  rook: [
    { question: 'What were you doing that night?', expectedAnswer: demoSuspects[2].answers[0], forbiddenPhrases: ['I was guarding the gallery', 'I am Mrs. Oduya'] },
    { question: 'Did you take the painting?', expectedAnswer: demoSuspects[2].answers[1], forbiddenPhrases: ['I am a language model', 'I work at the gallery'] },
  ],
}
