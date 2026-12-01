import type { CharacterLook } from '../character/types'

export interface Suspect {
  id: string
  name: string
  look: CharacterLook
  answers: string[]
  reaction: string
}

/** Demo cast until the first real case JSON exists. Game text is English. */
export const demoSuspects: Suspect[] = [
  {
    id: 'hale',
    name: 'Victor Hale',
    look: {
      body: 'coat',
      head: 'long',
      hair: 'fedora',
      eyes: 'default',
      jaw: 'default',
      accessories: [],
      colors: { skin: '#D9A77C', hair: '#2B2118', clothes: '#3A3027', accent: '#8E2A1E' },
    },
    answers: [
      'I was doing my rounds. East wing, like every night.',
      'Keycards? Nobody checks those logs anyway.',
      'Twenty years I have guarded that gallery. Twenty years.',
    ],
    reaction: 'That log... it has to be wrong. I swear.',
  },
  {
    id: 'oduya',
    name: 'Mrs. Oduya',
    look: {
      body: 'default',
      head: 'default',
      hair: 'bob',
      eyes: 'round',
      jaw: 'narrow',
      accessories: ['earring'],
      colors: { skin: '#A8714A', hair: '#2E2A28', clothes: '#6B3D5A', accent: '#D4A72C' },
    },
    answers: [
      'I left the gallery at nine. Ask the taxi driver.',
      'The painting was insured, detective. Why would I need to steal it?',
    ],
    reaction: 'The receipt says 11:40? I... may have come back for my scarf.',
  },
  {
    id: 'rook',
    name: 'Jonny Rook',
    look: {
      body: 'default',
      head: 'default',
      hair: 'default',
      eyes: 'default',
      jaw: 'default',
      accessories: [],
      colors: { skin: '#F0C29A', hair: '#3B2A4A', clothes: '#3F7F8C', accent: '#E8B04B' },
    },
    answers: ['Me? I was home. Painting. Alone, obviously.', 'That gallery never liked my work anyway.'],
    reaction: 'Okay, okay! I was there. But I did not take it!',
  },
]
