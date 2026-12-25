import { useState } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { count, levels } from '../../lib/inbox.js'
import { ease } from '../motion.jsx'
import { Rolling } from '../app/parts.jsx'

/* How the open emails divide into the four levels: one bar for the shares, numbers for the counts. */
export function Levels({ emails }) {
  const rows = levels.map((l) => ({ ...l, n: emails.filter((e) => e.level === l.id).length }))
  return (
    <>
      <div aria-hidden="true" className="flex h-2 gap-0.5">
        {rows.filter((l) => l.n).map((l) => <span key={l.id} className="transition-[flex-grow] duration-500 first:rounded-l-[4px] last:rounded-r-[4px]" style={{ flexGrow: l.n, flexBasis: 0, background: l.color }} />)}
      </div>
      <ul className="mt-4 grid flex-1 grid-cols-2 content-between gap-x-4 gap-y-4">
        {rows.map((l) => (
          <li key={l.id}>
            <Link to={`/inbox?level=${l.id}`} className="group block">
              <Rolling value={l.n} className="text-[24px] leading-7 font-normal tracking-[-0.03em]" />
              <span className="flex items-center gap-2 text-[14px] leading-5 font-medium"><span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ background: l.color }} /><span className="underline-offset-4 group-hover:underline">{l.name}</span></span>
              <span className="block text-[13px] leading-[18px] text-mute">{l.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

/* New emails on each of the last days, with the critical ones named when a day is touched. */
export function PerDay({ emails }) {
  const [over, setOver] = useState(null)
  const days = [...new Set(emails.map((e) => e.date.toDateString()))].slice(0, 9).reverse().map((day) => {
    const list = emails.filter((e) => e.date.toDateString() === day)
    return { day: list[0].day, short: ['Today', 'Yesterday'].includes(list[0].day) ? list[0].day : list[0].date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), n: list.length, critical: list.filter((e) => e.level === 'Critical').length }
  })
  const most = Math.max(...days.map((d) => d.n))
  return (
    <ul className="flex min-h-36 flex-1 items-stretch gap-1">
      {days.map((d, i) => (
        <li
          key={d.day} tabIndex={0} aria-label={`${d.day}: ${count(d.n, 'email')}, ${d.critical} critical`}
          onMouseEnter={() => setOver(i)} onMouseLeave={() => setOver(null)} onFocus={() => setOver(i)} onBlur={() => setOver(null)}
          className="relative flex min-w-0 flex-1 flex-col text-center outline-offset-0"
        >
          <span className="flex flex-1 flex-col justify-end border-b border-edge">
            <span className="mb-1 text-[13px] leading-4 text-soft tabular-nums">{d.n}</span>
            <motion.span initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.6, delay: i * 0.05, ease }} style={{ height: `${(d.n / most) * 76}%` }} className={`mx-auto w-full max-w-6 origin-bottom rounded-t-[4px] transition-colors ${over === i ? 'bg-ink' : 'bg-[#8a8a8a]'}`} />
          </span>
          <span className="mt-1.5 truncate text-[12px] leading-4 text-mute">{d.short}</span>
          {over === i && <span role="presentation" className={`pointer-events-none absolute top-0 z-10 rounded-[10px] bg-ink px-3 py-2 text-left text-[13px] leading-[18px] whitespace-nowrap text-white shadow-float ${i < days.length / 2 ? 'left-0' : 'right-0'}`}><span className="block font-medium">{d.day}</span>{count(d.n, 'email')}, {d.critical} critical</span>}
        </li>
      ))}
    </ul>
  )
}
