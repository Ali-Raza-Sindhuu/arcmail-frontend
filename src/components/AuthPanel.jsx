import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { categories } from '../data/categories.js'
import { ease } from './motion.jsx'
import { Icon, LogoTile } from './ui.jsx'

/* x, y and an example count. Positions sit on a 0-200 grid with the logo at 100,100. */
const spots = { work: [0, 0, 7], university: [100, 0, 4], jobs: [200, 0, 3], bank: [0, 100, 2], security: [200, 100, 1], newsletters: [0, 200, 6], promotions: [100, 200, 5], social: [200, 200, 2] }
const nodes = categories.map((c) => {
  const [x, y, count] = spots[c.id]
  return { ...c, x, y, count }
})
const slides = [
  { title: 'Read, group and sort.', body: 'ARCMAIL reads your last 30 emails and groups them by what they are about.' },
  { title: 'See how many of each.', body: 'Every category shows its count, so you know what fills your inbox.' },
  { title: 'Start with what matters.', body: 'Work, study and security mail stands out. The rest can wait.' },
]
const lines = 'M0 0H200V200H0zM100 0V200M0 100H200M0 0 200 200M200 0 0 200'

export default function AuthPanel() {
  const [slide, setSlide] = useState(0)
  const [paused, setPaused] = useState(false)
  const still = useReducedMotion()

  useEffect(() => {
    if (paused || still) return
    const timer = setTimeout(() => setSlide((slide + 1) % slides.length), 5000)
    return () => clearTimeout(timer)
  }, [slide, paused, still])

  return (
    <aside
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="sticky top-2 m-2 hidden h-[calc(100svh-16px)] min-h-[420px] flex-col self-start overflow-hidden items-center rounded-[20px] bg-well px-6 pt-10 pb-5 lg:flex"
    >
      <div className="mt-auto min-h-[52px] text-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={slide} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25, ease }}>
            <h2 className="text-[18px] leading-6 font-medium">{slides[slide].title}</h2>
            <p className="mt-1.5 text-[13px] leading-5 text-mute">{slides[slide].body}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div aria-hidden="true" className="relative mt-[clamp(28px,7svh,64px)] mb-auto aspect-square w-[min(310px,calc(100svh-330px))] min-w-[200px]">
        <svg viewBox="0 0 200 200" className="absolute inset-0 size-full overflow-visible" fill="none">
          <path d={lines} stroke="#a9aaa6" strokeWidth="1" strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />
          {!still && nodes.map((n, i) => (
            <motion.circle
              key={n.name}
              r="1.5"
              fill="#e8621c"
              initial={{ cx: 100, cy: 100, opacity: 0 }}
              animate={{ cx: n.x, cy: n.y, opacity: [0, 1, 1, 0] }}
              transition={{ duration: 2, delay: i * 0.45, repeat: Infinity, repeatDelay: 1.6, ease: 'easeInOut' }}
            />
          ))}
        </svg>
        <LogoTile className="absolute top-1/2 left-1/2 size-[58px] -translate-1/2 rounded-[14px]" />
        {nodes.map((n) => (
          <div
            key={n.name}
            style={{ left: `${n.x / 2}%`, top: `${n.y / 2}%` }}
            className={`absolute size-10 -translate-1/2 transition-opacity duration-500 ${slide === 2 && !n.key ? 'opacity-25' : ''}`}
          >
            <span className={`grid size-10 place-items-center rounded-[10px] border shadow-[0_6px_16px_-8px_rgb(15_15_15/0.35)] transition-colors duration-500 ${slide === 2 && n.key ? 'border-ink bg-ink text-white' : 'border-line bg-paper text-ink'}`}>
              <Icon path={n.icon} className="size-5" />
            </span>
            <span className={`absolute -top-2 -right-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#e8621c] px-1 text-[11px] font-medium text-white tabular-nums transition-opacity duration-500 ${slide === 1 ? '' : 'opacity-0'}`}>{n.count}</span>
            <span className="absolute top-full left-1/2 mt-1 -translate-x-1/2 bg-well px-1 text-[11px] leading-4 text-mute">{n.name}</span>
          </div>
        ))}
      </div>

      <div className="mt-8 flex">
        {slides.map((s, i) => (
          <button key={s.title} type="button" aria-label={`Show: ${s.title}`} aria-current={slide === i} onClick={() => setSlide(i)} className="grid size-6 place-items-center">
            <span className={`size-1.5 rounded-full transition-colors ${slide === i ? 'bg-ink' : 'bg-[#b4b5b1]'}`} />
          </button>
        ))}
      </div>
    </aside>
  )
}
