import { useState } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { when } from '../../lib/inbox.js'
import { byDate, calendarLink, dayAfter, sameDay, timeLeft } from '../../lib/tasks.js'
import { card, heading, primary, quiet } from '../app/parts.jsx'
import { ease } from '../motion.jsx'
import Avatar from '../app/Avatar.jsx'
import { Icon, icons } from '../ui.jsx'

const BACK = 4
const DAYS = 14
const FEW = 5

/* From the minute an email came in to the day its task is due. The black line is now.
   The dates stand behind the last day at the latest, so they always have room. */
export default function Timeline({ tasks }) {
  const [all, setAll] = useState(false)
  const start = dayAfter(new Date(new Date().setHours(0, 0, 0, 0)), -BACK)
  const days = Array.from({ length: DAYS }, (_, i) => dayAfter(start, i))
  const width = dayAfter(start, DAYS) - start
  // A place on the line, in percent. It may lie outside.
  const at = (date) => ((date - start) / width) * 100
  const now = new Date()

  const dated = tasks.filter((t) => t.due).sort(byDate)
  const next = dated.find((t) => !t.late)
  const shown = all ? dated : dated.slice(0, FEW)

  return (
    <section aria-label="Your next deadlines" className={`bg-paper ${card}`}>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="min-w-0">
          <h2 className={heading}>{next ? `${timeLeft(next.due)} left` : dated.length ? 'These dates have passed' : 'No deadlines ahead'}</h2>
          <p className="mt-1 max-w-[60ch] text-[14px] leading-[21px] text-pretty text-mute">{next ? next.title : dated.length ? 'Do them now, give them a new date, or tick them off.' : 'When an email names a date, I put it here.'}</p>
        </div>
        {next && (
          <div className="flex flex-wrap gap-2">
            <Link to={next.to} className={primary}>{next.kind === 'job' ? 'Open the job' : 'Open the email'}</Link>
            <a href={calendarLink(next)} target="_blank" rel="noopener noreferrer" className={quiet}><Icon path={icons.calendar} />Add to calendar</a>
          </div>
        )}
      </div>

      {dated.length > 0 && (
        <div className="relative mt-4 lg:grid lg:grid-cols-[minmax(0,32%)_minmax(0,1fr)] lg:pr-32">
          <div aria-hidden="true" className="relative col-start-2 mb-2 h-10">
            {days.map((day, i) => {
              const today = sameDay(day, now)
              return (
                <span key={+day} style={{ left: `${(i / DAYS) * 100}%`, width: `${100 / DAYS}%` }} className={`absolute text-center text-[12px] leading-4 ${today ? 'font-medium text-ink' : 'text-mute'} ${i % 2 ? 'max-sm:hidden' : ''}`}>
                  <span className="max-sm:hidden">{day.toLocaleDateString('en-GB', { weekday: 'short' })}<br /></span>{day.getDate()}
                </span>
              )
            })}
          </div>
          {/* The weekends and the line for now, behind all rows. On phones the names stand there, so each row has its own short line. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-32 left-[calc((100%-8rem)*0.32)] max-lg:hidden">
            {days.map((day, i) => (day.getDay() === 0 || day.getDay() === 6) && <span key={+day} style={{ left: `${(i / DAYS) * 100}%`, width: `${100 / DAYS}%` }} className="absolute top-10 bottom-0 bg-page" />)}
            <span style={{ left: `${at(now)}%` }} className="absolute top-10 bottom-0 z-10 w-0.5 -translate-x-1/2 rounded-full bg-ink" />
          </div>
          <ol className="contents">
            {shown.map((t, i) => {
              const from = Math.min(Math.max(at(t.date), 0), 97)
              const to = Math.min(Math.max(at(t.due), from + 2.5), 100)
              const beyond = at(t.due) > 100
              return (
                <li key={t.key} className="contents">
                  <Link to={t.to} className="group relative rounded-[12px] py-2 pr-4 text-[14px] leading-5 max-lg:block max-lg:pb-0 lg:col-start-1 lg:flex lg:items-center lg:gap-3">
                    <Avatar name={t.sender} className="size-8 rounded-[9px] text-[13px] max-lg:hidden" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium underline-offset-4 group-hover:underline">{t.title}</span>
                      <span className="block truncate text-[13px] leading-[18px] text-mute">{t.sender}<span className="lg:hidden">, {t.late ? 'late since' : 'due'} {t.dueWhen}</span></span>
                    </span>
                  </Link>
                  <div title={`${t.sender} wrote ${when(t.date)}. Due ${t.dueWhen}.`} className="relative h-6 lg:col-start-2 lg:h-auto lg:min-h-11">
                    <span aria-hidden="true" style={{ left: `${at(now)}%` }} className="absolute inset-y-1 z-10 w-0.5 -translate-x-1/2 rounded-full bg-ink lg:hidden" />
                    <motion.span
                      aria-hidden="true" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.7, delay: 0.1 + i * 0.07, ease }}
                      style={{ left: `${from}%`, width: `${to - from}%`, background: t.look.bar }}
                      className={`absolute top-1/2 h-2 origin-left -translate-y-1/2 rounded-full ${at(t.date) < 0 ? 'rounded-l-none' : ''} ${beyond ? 'rounded-r-none [mask-image:linear-gradient(90deg,#000_75%,transparent)]' : ''} ${t.late ? 'opacity-60' : ''}`}
                    />
                    {!beyond && <span aria-hidden="true" style={{ left: `${to}%` }} className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-paper bg-ink" />}
                    <span
                      style={{ left: `${to}%` }}
                      className={`absolute top-1/2 -translate-y-1/2 px-3 text-[13px] leading-[18px] font-medium whitespace-nowrap max-lg:hidden ${t.late || t.dueRank === 0 ? 'text-ink' : 'text-mute'}`}
                    >{t.late ? `Late, ${t.dueWhen}` : t.dueWhen}</span>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      )}
      {dated.length > FEW && <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mt-4 text-[14px] font-medium underline underline-offset-4">{all ? 'Show fewer' : `Show ${dated.length - FEW} more`}</button>}
    </section>
  )
}
