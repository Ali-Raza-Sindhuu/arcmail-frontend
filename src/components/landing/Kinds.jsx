import { useEffect, useRef } from 'react'
import { categories } from '../../data/categories.js'
import { Icon } from '../ui.jsx'

// 60px a second is one whole pixel for each frame of a normal screen. At speeds in between, the letters flicker.
const PX_PER_MS = 60 / 1000
const STOP_MS = 500

/* A row that moves without end and rests under the cursor. Where the reference shows customer logos, ARCMAIL shows what it sorts. */
export default function Kinds() {
  const list = useRef(null)
  const move = useRef(null)
  const frame = useRef(0)

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    move.current = list.current.animate(null, { duration: 1, iterations: Infinity })
    // The width is only final when the font is there, and it changes with the window.
    const watch = new ResizeObserver(() => {
      // One last call can come while the page is being left.
      if (!list.current) return
      const half = Math.round(list.current.offsetWidth / 2)
      move.current.effect.setKeyframes({ transform: ['translateX(0)', `translateX(${-half}px)`] })
      move.current.effect.updateTiming({ duration: half / PX_PER_MS })
    })
    watch.observe(list.current)
    return () => {
      watch.disconnect()
      cancelAnimationFrame(frame.current)
      move.current.cancel()
      move.current = null
    }
  }, [])

  // Changes the speed little by little: 0 stands still, 1 is the full speed.
  const speed = (to) => {
    if (!move.current) return
    cancelAnimationFrame(frame.current)
    const from = move.current.playbackRate
    let start
    const step = (now) => {
      start ??= now
      const part = Math.min((now - start) / STOP_MS, 1)
      move.current.playbackRate = from + (to - from) * part
      if (part < 1) frame.current = requestAnimationFrame(step)
      // Ends on a whole pixel, where the letters are sharp.
      else move.current.currentTime = Math.round(move.current.currentTime * PX_PER_MS) / PX_PER_MS
    }
    frame.current = requestAnimationFrame(step)
  }

  const row = [...categories, ...categories]
  return (
    <section aria-label="Kinds of email" className="overflow-hidden">
      <p className="text-center text-[1rem] text-mute">ARCMAIL knows what each email is about</p>
      <div onPointerEnter={() => speed(0)} onPointerLeave={() => speed(1)} className="mt-1 py-4 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <ul ref={list} className="flex w-max will-change-transform">
          {[...row, ...row].map((c, i) => (
            <li key={i} aria-hidden={i >= categories.length} className="flex items-center gap-3 px-8 text-[1.6rem] font-semibold tracking-[-0.03em] text-[#85888d]"><Icon path={c.icon} className="size-7" />{c.name}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
