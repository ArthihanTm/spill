import { useEffect, useRef, useState } from 'react'

const MIN_GAP_MS = 3000
const EXTRA_GAP_MS = 3000
const BLINK_MS = 120

/** True for a short moment every 3 to 6 seconds (random), like a natural blink. */
export function useBlink(enabled: boolean, random: () => number = Math.random): boolean {
  const [blinking, setBlinking] = useState(false)
  // Kept in a ref so an inline function from the caller does not restart the timer every render.
  const randomRef = useRef(random)
  useEffect(() => {
    randomRef.current = random
  })

  useEffect(() => {
    if (!enabled) return
    let timer: ReturnType<typeof setTimeout>
    const scheduleBlink = () => {
      timer = setTimeout(() => {
        setBlinking(true)
        timer = setTimeout(() => {
          setBlinking(false)
          scheduleBlink()
        }, BLINK_MS)
      }, MIN_GAP_MS + randomRef.current() * EXTRA_GAP_MS)
    }
    scheduleBlink()
    return () => {
      clearTimeout(timer)
      setBlinking(false)
    }
  }, [enabled])

  return enabled && blinking
}
