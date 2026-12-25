import { useEffect, useRef } from 'react'
import { AnimatePresence, motion, useInView } from 'motion/react'
import { ease, useAutoplay } from './motion.jsx'
import { Avatar, Icon, LogoTile, icons } from './ui.jsx'
import { Tag } from './landing/parts.jsx'

/* Parts of a screen light up one after the other when their phone comes to the front. */
const wake = 'transition-[opacity,transform] duration-500 group-data-[on=true]:delay-[calc(var(--i)*70ms+250ms)] group-data-[on=false]:translate-y-1.5 group-data-[on=false]:opacity-45'

function Row({ name, text, side, tone, i }) {
  return (
    <li style={{ '--i': i }} className={`flex items-center gap-2.5 border-b border-line py-[0.7rem] text-[0.875rem] leading-[1.25rem] ${wake}`}>
      <Avatar name={name} className="size-8 rounded-full text-[0.85rem]" />
      <span className="min-w-0 flex-1"><span className="flex justify-between gap-2"><span className="truncate font-semibold">{name}</span>{side && <span className={`shrink-0 text-[0.8rem] ${tone ?? 'text-mute'}`}>{side}</span>}</span><span className="block truncate text-mute">{text}</span></span>
    </li>
  )
}

const list = (head, rows) => <><p className="text-[1.15rem] font-semibold">{head}</p><ul className="mt-1.5">{rows.map((r, i) => <Row key={r[0] + r[1]} name={r[0]} text={r[1]} side={r[2]} tone={r[3]} i={i} />)}</ul></>

export const phones = [
  ['To do', icons.list, 'Your list for today, on the way', list('To do', [['Nadia Rahman', 'Send Nadia your slides', 'Today', 'text-red'], ['Lena Fischer', 'Choose an interview time', 'Thu'], ['Omar Siddiq', 'Check the invoice hours', ''], ['City Bank', 'Pay the card bill', 'Wed'], ['Prof. Weber', 'Hand in the report', 'Fri'], ['Housing Office', 'Sign the new contract', '30 Dec']])],
  ['Replies', icons.spark, 'Replies ready to check and copy', <>
    <div className="flex items-center gap-2 whitespace-nowrap"><p className="text-[1rem] font-semibold tracking-[-0.02em]">Check the invoice</p><Tag tone="amber" className="!px-1.5 !text-[0.7rem]">High</Tag></div>
    <div style={{ '--i': 0 }} className={`mt-3 flex gap-2.5 text-[0.875rem] leading-[1.3rem] ${wake}`}><Avatar name="Omar" className="size-8 rounded-full text-[0.85rem]" /><p><span className="font-semibold">Omar Siddiq</span><br /><span className="text-soft">Could you check the hours before I send it out?</span></p></div>
    <div style={{ '--i': 4 }} className={`mt-7 rounded-[0.9rem] border border-line p-3 text-[0.875rem] leading-[1.3rem] shadow-float ${wake}`}><Tag className="!text-[0.75rem]"><Icon path={icons.spark} className="size-3" />Draft ready</Tag><p className="mt-2">Hi Omar, thanks. I will check the hours and write to you as soon as I am done.</p><span className="mt-3 ml-auto grid size-9 place-items-center rounded-[0.6rem] bg-ink text-white"><Icon path={icons.copy} /></span></div>
  </>],
  ['Jobs', icons.jobs, 'Every job you applied for, with its stage', list('Jobs', [['Northwind', 'Frontend Developer', 'Interview', 'text-violet'], ['Harbor Analytics', 'Data Visualization', 'In review', 'text-amber'], ['Pixelmint', 'UI Developer', 'Offer', 'text-green'], ['Cedar Health', 'Junior Engineer', 'Applied'], ['Brightlane', 'React Developer', 'Closed', 'text-red'], ['Oakline', 'Web Developer', 'Applied']])],
  ['Inbox', icons.inbox, 'Emails already sorted by what they are', list('Inbox', [['Work', 'Client demo, invoice, plan', '7'], ['University', 'Report, exam dates', '4'], ['Jobs', 'Interview, two answers', '3'], ['Bank', 'Card bill, statement', '2'], ['Newsletters', 'Nothing to do here', '6'], ['Promotions', 'Nothing to do here', '5']])],
  ['Dashboard', icons.home, 'What needs you today, in one look', <>
    <p className="text-[1.3rem] leading-[1.6rem] font-medium tracking-[-0.04em]">Good morning,<br />Alex</p>
    <ul className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-[0.9rem] border border-line bg-line">
      {[['Critical', 2], ['Things to do', 6], ['Due this week', 4], ['Emails read', 30]].map(([name, n], i) => <li key={name} className="bg-paper p-2.5"><span style={{ '--i': i }} className={`block ${wake}`}><span className="block text-[0.75rem] leading-4 text-mute">{name}</span><span className={`block text-[1.6rem] leading-8 font-medium tracking-[-0.04em] ${i ? '' : 'text-red'}`}>{n}</span></span></li>)}
    </ul>
    <div style={{ '--i': 5 }} className={`mt-3 rounded-[0.9rem] border border-line p-3 text-[0.8rem] leading-[1.15rem] shadow-float ${wake}`}><p className="flex items-center gap-2 text-[0.875rem] font-semibold"><LogoTile className="size-6 rounded-[0.45rem]" />2 emails need you first</p><p className="mt-2 text-mute">4 more tasks in your inbox. The other emails can wait.</p></div>
  </>],
]
export const phoneAt = (n) => ((n % phones.length) + phones.length) % phones.length

/* The phones stand on a big wheel behind the horizon. All measures are in rem, from the top of the stage. */
const TOP = 1.2 // where the phones begin
const HORIZON = 27.6
const CENTER = 151 // the middle of the wheel, far below the page
const RIM = CENTER - HORIZON
/* Light along the horizon: colors with their height above it. */
const light = (height, ...stops) => ({ background: `radial-gradient(circle ${RIM + height}rem at 50% ${CENTER}rem, ${stops.map(([color, at]) => `${color} ${RIM + at}rem`).join(', ')})` })

/* Turns the wheel. `stage` goes on the box around it. */
export function useWheel() {
  const stage = useRef(null)
  const shown = useInView(stage, { once: true, amount: 0.3 })
  return { stage, shown, ...useAutoplay(stage, 4200) }
}

/* Fills its box. The horizon has the page's color, or the one in `--ground`. */
export function Wheel({ turn, go, shown, angle = 7.9 }) {
  // Where the wheel stood before, so a new phone comes in from the right side.
  const before = useRef(turn)
  const last = before.current
  useEffect(() => { before.current = turn }, [turn])
  const dragged = useRef(false)

  const swipe = (_, { offset }) => {
    if (Math.abs(offset.x) < 40 || Math.abs(offset.x) < Math.abs(offset.y)) return
    dragged.current = true
    setTimeout(() => { dragged.current = false })
    go(turn - Math.sign(offset.x))
  }

  return (
    <>
      <div aria-hidden="true" style={light(15, ['transparent', -1], ['#f2b5d3', -1], ['#f7cfae', 4.5], ['transparent', 15])} className="absolute inset-0" />
      <motion.div aria-hidden="true" onPanEnd={swipe} onClickCapture={(e) => { if (dragged.current) e.stopPropagation() }} className="absolute inset-0 bottom-1 touch-pan-y overflow-clip text-left select-none">
        <AnimatePresence custom={turn}>
          {[-2, -1, 0, 1, 2].map((place) => {
            const n = turn + place
            return (
              <motion.div
                key={n} data-on={!place} onClick={() => { if (place) go(n) }}
                custom={turn} initial={shown && n - last !== place ? { rotate: (n - last) * angle, y: 0 } : false}
                animate={{ rotate: shown ? place * angle : 0, y: shown ? 0 : '18rem' }} variants={{ away: (now) => ({ rotate: (n - now) * angle, opacity: 0 }) }} exit="away"
                transition={{ duration: 0.95, ease }}
                style={{ top: `${TOP}rem`, transformOrigin: `50% ${CENTER - TOP}rem`, zIndex: 3 - Math.abs(place) }}
                className={`group absolute left-1/2 -ml-[8.1rem] h-[31rem] w-[16.2rem] rounded-[2.8rem] border-[0.55rem] border-ink bg-paper px-3.5 pt-13 shadow-sheet will-change-transform ${place ? 'cursor-pointer' : ''}`}
              >
                <span className="absolute top-3 left-1/2 h-6 w-[5.3rem] -translate-x-1/2 rounded-full bg-ink" /><span className="absolute top-3.5 left-5 text-[0.8rem] font-semibold">9:41</span>
                {phones[phoneAt(n)][3]}
              </motion.div>
            )
          })}
        </AnimatePresence>
      </motion.div>
      {/* In front of the phones: a haze, and the ground they sink into. */}
      <div aria-hidden="true" style={light(6, ['var(--ground, var(--color-page))', -0.05], ['rgb(244 190 205 / 0.9)', 0], ['rgb(247 207 174 / 0.35)', 2.6], ['transparent', 6])} className="pointer-events-none absolute inset-0 z-10" />
    </>
  )
}

/* One sentence about the phone in front. */
export function Sentence({ turn, className }) {
  return (
    <div className="relative">
      <AnimatePresence initial={false}>
        <motion.p key={turn} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12, position: 'absolute', inset: 0 }} transition={{ duration: 0.4, ease }} className={className}>{phones[phoneAt(turn)][2]}</motion.p>
      </AnimatePresence>
    </div>
  )
}

/* The small menu below the phones. Without `names` only the chosen one shows its name. */
export function Dock({ turn, go, names }) {
  const at = phoneAt(turn)
  return (
    <div role="group" aria-label="Screens" className="isolate mx-auto flex w-fit gap-0.5 rounded-full bg-paper p-1.5 shadow-float">
      {phones.map(([name, icon, text], i) => (
        <button key={name} type="button" aria-pressed={at === i} aria-label={`${name}: ${text}`} onClick={() => go(turn + (phoneAt(i - at + 2) - 2))} className={`relative flex h-9 items-center gap-2 rounded-full px-3 text-[0.95rem] font-medium transition-colors duration-300 lg:h-[2.6rem] lg:px-4 ${at === i ? 'text-ink' : 'text-mute hover:text-ink'}`}>
          {at === i && <motion.span layoutId="phone" transition={{ type: 'spring', stiffness: 380, damping: 34 }} className="absolute inset-0 rounded-full bg-well" />}
          <Icon path={icon} className="relative z-10 size-4" /><span className={`relative z-10 ${at === i ? '' : names ? 'max-sm:hidden' : 'hidden'}`}>{name}</span>
        </button>
      ))}
    </div>
  )
}
