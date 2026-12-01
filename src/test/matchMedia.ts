import { vi } from 'vitest'

/** jsdom has no matchMedia; stub it with a fixed reduced-motion preference. */
export function stubReducedMotion(reduced: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: reduced && query.includes('prefers-reduced-motion'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  )
}
