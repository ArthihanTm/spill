import type { Case } from '../game/types'
import ashfordEmerald from './ashford-emerald.json'

// Assigning to `Case` makes `tsc` check the shape of every case file at build time.
const ashford: Case = ashfordEmerald

export const cases: Case[] = [ashford]
