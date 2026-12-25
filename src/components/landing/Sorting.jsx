import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { categories, categoryById } from '../../data/categories.js'
import { ease, useMedia, usePlaying } from '../motion.jsx'
import { Avatar, Icon, icons } from '../ui.jsx'

const mails = [
  ['work', 'Nadia Rahman', 'Client demo moved to tomorrow'],
  ['promotions', 'Garden Shop', '20% off this week'],
  ['bank', 'City Bank', 'Your card statement is ready'],
  ['social', 'Mia Torres', 'Mia tagged you in a photo'],
  ['university', 'Prof. Weber', 'Last week for the report'],
  ['newsletters', 'Book Club', 'Ten books for January'],
  ['jobs', 'Lena Fischer', 'Interview invitation'],
  ['security', 'Account security', 'New sign-in on your phone'],
]
const already = { work: 7, university: 4, jobs: 3, bank: 2, security: 1, newsletters: 6, promotions: 5, social: 2 }
const tones = {
  work: 'bg-[#fde3cd] text-[#8a3f05]', university: 'bg-violet-tint text-violet', jobs: 'bg-[#fbdbe8] text-[#94205a]', bank: 'bg-[#dfe7fb] text-[#2b4ba3]',
  security: 'bg-red-tint text-red', newsletters: 'bg-well text-soft', promotions: 'bg-amber-tint text-amber', social: 'bg-green-tint text-green',
}

// Seconds: the email is read, flies to its group, and rests there.
const READ = 0.8
const FLY = 0.9
const REST = 1.2

/* The way to group `i`, in a box of 100 x 100 that stretches to its real size. The easings keep the flying email on its line. */
const slow = (t) => t * t * (3 - 2 * t)
const toTheSide = (i) => {
  const y = ((i + 0.5) / categories.length) * 100
  return {
    line: `M0 50C50 50 50 ${y} 100 ${y}`,
    left: ['0%', '100%'], leftEase: (t) => { const s = slow(t); return s * (1.5 - 1.5 * s + s * s) },
    top: ['50%', `${y}%`], topEase: (t) => slow(slow(t)),
  }
}
// On phones the line runs down between two columns: a gap of 1.5rem, then rows of 2.5rem.
const down = (i) => {
  const y = ((1.5 + 2.5 * (Math.floor(i / 2) + 0.5)) / 11.5) * 100
  const x = i % 2 ? 100 : 0
  const bend = y - 9
  return {
    line: `M50 0V${bend}Q50 ${y} ${x} ${y}`,
    times: [0, bend / y, 1],
    left: ['50%', '50%', `${x}%`], leftEase: [(t) => t, (t) => t * t],
    top: ['0%', `${bend}%`, `${y}%`], topEase: [(t) => t * t, (t) => t * (2 - t)],
  }
}

/* One email after the other flies along its line to the group it belongs to. */
export default function Sorting() {
  const box = useRef(null)
  const playing = usePlaying(box)
  const calm = useReducedMotion()
  const route = useMedia('(min-width: 640px)') ? toTheSide : down
  const [sent, setSent] = useState(0)
  const [arrived, setArrived] = useState(false)
  const landed = arrived || calm
  const [group, from, subject] = mails[sent % mails.length]
  const way = route(categories.findIndex((c) => c.id === group))
  const flight = { delay: READ, duration: FLY, times: way.times }

  useEffect(() => {
    if (!playing) return
    const land = setTimeout(() => setArrived(true), (READ + FLY) * 1000)
    const next = setTimeout(() => { setArrived(false); setSent(sent + 1) }, (READ + FLY + REST) * 1000)
    return () => { clearTimeout(land); clearTimeout(next) }
  }, [playing, sent])

  // Every round brings each group one more email.
  const total = (id) => already[id] + Math.floor((sent + landed - mails.findIndex((m) => m[0] === id) - 1) / mails.length) + 1

  return (
    <div ref={box} className="sm:grid sm:grid-cols-[18.4rem_minmax(0,1fr)] sm:items-center">
      <div aria-hidden="true" className="relative">
        <span className="absolute inset-x-5 -bottom-3 h-10 rounded-[1.1rem] border border-line bg-paper opacity-50 max-sm:hidden" />
        <span className="absolute inset-x-2.5 -bottom-1.5 h-10 rounded-[1.1rem] border border-line bg-paper opacity-80 max-sm:hidden" />
        <div className="relative h-[7rem] overflow-hidden rounded-[1.1rem] border border-line bg-paper shadow-float">
          <AnimatePresence initial={false}>
            <motion.div key={sent} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -26 }} transition={{ duration: 0.45, ease }} className="absolute inset-0 flex flex-col p-3.5">
              <div className="flex gap-2.5 text-[0.9rem] leading-[1.2rem]">
                <Avatar name={from} className="size-8 rounded-[0.55rem] text-[0.85rem]" />
                <p className="min-w-0"><span className="block truncate font-semibold">{from}</span><span className="block truncate text-mute">{subject}</span></p>
              </div>
              <span className={`mt-auto inline-flex items-center gap-1.5 self-start rounded-full px-2.5 py-1 text-[0.8rem] leading-[1rem] font-medium transition-colors duration-300 ${landed ? tones[group] : 'bg-page text-mute'}`}>
                <Icon path={landed ? categoryById[group].icon : icons.spark} className="size-3.5" />{landed ? categoryById[group].name : 'Reading'}
              </span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="relative max-sm:pt-6 sm:grid sm:grid-cols-[minmax(0,1fr)_10.4rem]">
        <div aria-hidden="true" className="max-sm:absolute max-sm:inset-y-0 max-sm:left-1/2 max-sm:w-7 max-sm:-translate-x-1/2 sm:relative">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="none">
            {categories.map((c, i) => <path key={c.id} d={route(i).line} vectorEffect="non-scaling-stroke" className="stroke-edge" />)}
            {playing && <motion.path key={sent} d={way.line} vectorEffect="non-scaling-stroke" strokeWidth="1.5" stroke="currentColor" className={tones[group]} initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ delay: READ - 0.15, duration: FLY + 0.9, times: [0, 0.15, 0.65, 1] }} />}
          </svg>
          {playing && (
            <motion.span
              key={sent}
              initial={{ left: way.left[0], top: way.top[0], opacity: 0 }}
              animate={{ left: way.left, top: way.top, opacity: [0, 1, 1, 0] }}
              transition={{ left: { ...flight, ease: way.leftEase }, top: { ...flight, ease: way.topEase }, opacity: { ...flight, times: [0, 0.12, 0.88, 1] } }}
              className={`absolute grid size-6 -translate-1/2 place-items-center rounded-[0.5rem] shadow-float ${tones[group]}`}
            >
              <Icon path={icons.mail} className="size-3.5" />
            </motion.span>
          )}
        </div>

        <ul className="max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-7">
          {categories.map((c) => {
            const here = landed && c.id === group
            return (
              <li key={c.id} className="min-w-0 py-1 sm:py-[0.2rem]">
                <motion.span animate={{ scale: here ? 1.05 : 1 }} transition={{ type: 'spring', stiffness: 420, damping: 16 }} className={`flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[0.8rem] font-medium transition-colors duration-300 max-[23.5rem]:gap-1 max-[23.5rem]:px-2 max-[23.5rem]:text-[0.75rem] sm:gap-2 sm:px-3 sm:text-[0.9rem] ${here ? `border-transparent ${tones[c.id]}` : 'border-line bg-paper text-soft'}`}>
                  <Icon path={c.icon} className="size-3.5 sm:size-4" /><span className="truncate">{c.name}</span>
                  <span aria-hidden="true" className="relative ml-auto h-[1.2rem] w-4 shrink-0 overflow-hidden text-right text-[0.8rem] leading-[1.2rem] tabular-nums max-[23.5rem]:hidden">
                    <AnimatePresence initial={false}>
                      <motion.span key={total(c.id)} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '-100%' }} transition={{ duration: 0.35, ease }} className="absolute inset-0">{total(c.id)}</motion.span>
                    </AnimatePresence>
                  </span>
                </motion.span>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
