import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { closeOf, leftOf, when } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import { byDate, calendarLink, dayAfter, sameDay } from '../../lib/tasks.js'
import Avatar from '../app/Avatar.jsx'
import { Open } from '../app/Open.jsx'
import { Due, card, primary, quiet, useNow } from '../app/parts.jsx'
import { ease } from '../motion.jsx'
import { Icon, icons } from '../ui.jsx'

const BACK = 4
const DAYS = 14
const FEW = 5
const paint = { over: 'bg-red', hot: 'bg-red', now: 'bg-red', soon: 'bg-[#d97a1c]' }

/* The first deadline in large letters, also if it is late, and below it every task from the minute its email came in to the day it is due.
   The black line is now. The times stand behind the last day at the latest, so they always have room. */
export default function Timeline({ tasks }) {
  const { changeTask } = useApp()
  const [all, setAll] = useState(false)
  const now = useNow()
  const start = dayAfter(new Date(new Date(now).setHours(0, 0, 0, 0)), -BACK)
  const days = Array.from({ length: DAYS }, (_, i) => dayAfter(start, i))
  const width = dayAfter(start, DAYS) - start
  // A place on the line, in percent. It may lie outside.
  const at = (date) => ((date - start) / width) * 100

  const dated = tasks.filter((t) => t.due).sort(byDate)
  const next = dated[0]
  if (!next) return null
  const close = closeOf(next.due, now)
  const shown = all ? dated : dated.slice(0, FEW)

  return (
    <section aria-label="Your next deadlines" className={`mb-4 bg-paper ${card}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={next.key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <p className={`flex items-center gap-2.5 text-[34px] leading-10 tracking-[-0.045em] whitespace-nowrap tabular-nums ${close === 'soon' ? 'text-amber' : close ? 'text-red' : ''}`}><Icon path={icons.clock} className="size-7 [stroke-width:1.9]" />{leftOf(next.due, now)}</p>
          <p className="min-w-0 flex-1 basis-56 text-[15px] leading-[22px] text-balance">{next.title}</p>
          <div className="flex gap-2">
            <Open to={next.to} className={primary}>Open</Open>
            <button type="button" onClick={() => changeTask(next, { done: true })} className={quiet}><Icon path={icons.check} />Done</button>
            {next.due > now && <a href={calendarLink(next)} target="_blank" rel="noopener noreferrer" aria-label="Add to Google Calendar" title="Add to Google Calendar" className={`${quiet} !w-10 !px-0`}><Icon path={icons.calendar} /></a>}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="relative mt-5 @3xl:grid @3xl:grid-cols-[minmax(0,34%)_minmax(0,1fr)] @3xl:pr-32">
        <div aria-hidden="true" className="relative col-start-2 mb-2 h-10">
          {days.map((day, i) => {
            const today = sameDay(day, new Date(now))
            return (
              <span key={+day} style={{ left: `${(i / DAYS) * 100}%`, width: `${100 / DAYS}%` }} className={`absolute text-center text-[12px] leading-4 ${today ? 'font-medium text-ink' : 'text-mute'} ${i % 2 ? 'max-sm:hidden' : ''}`}>
                <span className="max-sm:hidden">{day.toLocaleDateString('en-GB', { weekday: 'short' })}<br /></span>{day.getDate()}
              </span>
            )
          })}
        </div>
        {/* The weekends and the line for now, behind all rows. On narrow pages the names stand there, so each row has its own short line. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-32 left-[calc((100%-8rem)*0.34)] hidden @3xl:block">
          {days.map((day, i) => (day.getDay() === 0 || day.getDay() === 6) && <span key={+day} style={{ left: `${(i / DAYS) * 100}%`, width: `${100 / DAYS}%` }} className="absolute top-10 bottom-0 bg-page" />)}
          <span style={{ left: `${at(now)}%` }} className="absolute top-10 bottom-0 z-10 w-0.5 -translate-x-1/2 rounded-full bg-ink" />
        </div>
        <ol className="contents">
          {shown.map((t, i) => {
            const from = Math.min(Math.max(at(t.date), 0), 97)
            const to = Math.min(Math.max(at(t.due), from + 2.5), 100)
            const beyond = at(t.due) > 100
            const color = paint[closeOf(t.due, now)] ?? 'bg-[#8a8a8a]'
            return (
              <li key={t.key} className="contents">
                <Open to={t.to} className="group relative flex items-center gap-3 rounded-[12px] py-1.5 pr-4 text-[14px] leading-5 @3xl:col-start-1">
                  <Avatar name={t.sender} className="size-8 rounded-[9px] text-[13px]" />
                  <span title={t.title} className="min-w-0 flex-1 truncate underline-offset-4 group-hover:underline">{t.title}</span>
                  <Due email={t} className="@3xl:hidden" />
                </Open>
                <div title={`${t.sender} wrote ${when(t.date)}. Due ${t.dueWhen}.`} className="relative h-5 @3xl:col-start-2 @3xl:h-auto @3xl:min-h-11">
                  <span aria-hidden="true" style={{ left: `${at(now)}%` }} className="absolute inset-y-1 z-10 w-0.5 -translate-x-1/2 rounded-full bg-ink @3xl:hidden" />
                  <motion.span
                    aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.7, delay: 0.1 + i * 0.07, ease }} style={{ left: `${from}%`, width: `${to - from}%` }}
                    className={`absolute top-1/2 h-2 origin-left -translate-y-1/2 rounded-full ${color} ${at(t.date) < 0 ? 'rounded-l-none' : ''} ${beyond ? 'rounded-r-none [mask-image:linear-gradient(90deg,#000_75%,transparent)]' : ''}`}
                  />
                  {!beyond && <span aria-hidden="true" style={{ left: `${to}%` }} className={`absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-paper ${color}`} />}
                  <span style={{ left: `${to}%` }} className="absolute top-1/2 hidden -translate-y-1/2 pl-3 @3xl:block"><Due email={t} /></span>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
      {dated.length > FEW && <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mt-4 text-[14px] font-medium underline underline-offset-4">{all ? 'Show fewer' : `${dated.length - FEW} more`}</button>}
    </section>
  )
}
