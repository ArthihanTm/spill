import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

const STORAGE_KEY = 'spill.ambient'

interface Ambient {
  ambient: boolean
  setAmbient(on: boolean): void
}

const AmbientContext = createContext<Ambient | null>(null)

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function readStored(): boolean | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'true' ? true : v === 'false' ? false : null
  } catch {
    return null
  }
}

/** Holds the "Ambient effects" switch (rain, lamp, smoke, steam, sway). */
export function AmbientProvider({ children }: { children: ReactNode }) {
  const [ambient, setState] = useState(() => readStored() ?? !prefersReducedMotion())
  const setAmbient = useCallback((on: boolean) => {
    setState(on)
    try {
      localStorage.setItem(STORAGE_KEY, String(on))
    } catch {
      // Private window or blocked storage: keep the choice in memory only.
    }
  }, [])
  const value = useMemo(() => ({ ambient, setAmbient }), [ambient, setAmbient])
  return <AmbientContext.Provider value={value}>{children}</AmbientContext.Provider>
}

// oxlint-disable-next-line react/only-export-components -- hook belongs next to its provider
export function useAmbient(): Ambient {
  const ctx = useContext(AmbientContext)
  if (!ctx) throw new Error('useAmbient must be used inside <AmbientProvider>')
  return ctx
}
