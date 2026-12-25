import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useInView, useReducedMotion } from 'motion/react'

export const ease = [0.22, 1, 0.36, 1]

/* True while the screen matches, for things that CSS cannot switch by itself. */
export function useMedia(query) {
  const watch = useCallback((changed) => {
    const media = matchMedia(query)
    media.addEventListener('change', changed)
    return () => media.removeEventListener('change', changed)
  }, [query])
  return useSyncExternalStore(watch, () => matchMedia(query).matches)
}

/* True while the element is on screen, unless the visitor prefers less motion. */
export function usePlaying(ref, amount = 0.3) {
  const seen = useInView(ref, { amount })
  const calm = useReducedMotion()
  return seen && !calm
}

/* Counts up on its own while the element is on screen. Waits while the visitor moves the mouse or uses the keyboard on it, and stops for good when they pick something. */
export function useAutoplay(ref, ms, on = true) {
  const [turn, setTurn] = useState(0)
  const [picked, setPicked] = useState(false)
  const [busy, setBusy] = useState(false)
  const rest = useRef(null)
  const running = usePlaying(ref) && on && !picked && !busy
  useEffect(() => {
    if (!running) return
    const next = setTimeout(() => setTurn(turn + 1), ms)
    return () => clearTimeout(next)
  }, [running, turn, ms])
  return {
    turn,
    running,
    go: (n) => { setPicked(true); setTurn(n) },
    wait: {
      // A mouse that only lies there while the page scrolls does not count.
      onPointerMove: (e) => {
        if (!e.movementX && !e.movementY) return
        setBusy(true)
        clearTimeout(rest.current)
        rest.current = setTimeout(() => setBusy(false), 2000)
      },
      onFocus: () => setBusy(true),
      onBlur: () => setBusy(false),
    },
  }
}

/* Counts from 0 to `last` after the component appears. */
export function useSteps(last, ms, delay = 450) {
  const calm = useReducedMotion()
  const [n, setN] = useState(calm ? last : 0)
  useEffect(() => {
    if (n >= last) return
    const next = setTimeout(() => setN(n + 1), n ? ms : delay)
    return () => clearTimeout(next)
  }, [n, last, ms, delay])
  return n
}
