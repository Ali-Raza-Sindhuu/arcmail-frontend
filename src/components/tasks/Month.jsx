import { useState } from 'react'
import { count, heatOf } from '../../lib/inbox.js'
import { byDate, calendarFile, dayAfter, sameDay, saveFile } from '../../lib/tasks.js'
import { notify } from '../Toaster.jsx'
import { card, heading } from '../app/parts.jsx'
import { Icon, icons } from '../ui.jsx'
import DayList from './DayList.jsx'

const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const turn = 'grid size-9 place-items-center rounded-full border border-edge transition-colors hover:border-ink'

/* A month with every task on the day it is due. */
export default function Month({ tasks, className = '' }) {
  const today = new Date()
  const [shown, setShown] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [picked, setPicked] = useState(today)
  const dated = tasks.filter((t) => t.due).sort(byDate)
  const on = (day) => dated.filter((t) => sameDay(t.due, day))
  const first = dayAfter(shown, -((shown.getDay() + 6) % 7))
  const last = new Date(shown.getFullYear(), shown.getMonth() + 1, 0)
  const days = Array.from({ length: Math.ceil((((shown.getDay() + 6) % 7) + last.getDate()) / 7) * 7 }, (_, i) => dayAfter(first, i))
  const go = (by) => setShown(new Date(shown.getFullYear(), shown.getMonth() + by, 1))
  const open = dated.filter((t) => !t.done)
  const save = () => {
    saveFile('arcmail-tasks.ics', calendarFile(open), 'text/calendar')
    notify({ variant: 'success', title: `${count(open.length, 'task')} saved in a file`, message: 'Open it, and your calendar takes them in.' })
  }

  return (
    <section aria-label="Calendar" className={`bg-paper ${card} ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className={heading} aria-live="polite">{shown.toLocaleDateString('en-GB', { month: 'long', ...(shown.getFullYear() !== today.getFullYear() && { year: 'numeric' }) })}</h2>
        <div className="flex gap-1.5">
          <button type="button" aria-label="Month before" onClick={() => go(-1)} className={turn}><Icon path={icons.back} /></button>
          <button type="button" aria-label="Next month" onClick={() => go(1)} className={turn}><Icon path={icons.next} /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center">
        {names.map((name) => <span key={name} aria-hidden="true" className="pb-1.5 text-[12px] leading-4 text-mute">{name}</span>)}
        {days.map((day) => {
          const own = on(day)
          const here = sameDay(day, picked)
          return (
            <button
              key={+day} type="button" aria-pressed={here} onClick={() => setPicked(day)}
              aria-label={`${day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}, ${count(own.length, 'task')}`}
              className={`flex h-12 flex-col items-center justify-center rounded-[13px] text-[14px] font-medium tabular-nums transition-colors ${here ? 'bg-ink text-white' : sameDay(day, today) ? 'bg-well' : 'hover:bg-page'} ${day.getMonth() !== shown.getMonth() && !here ? 'text-[#8a8a8a]' : ''}`}
            >
              {day.getDate()}
              <span aria-hidden="true" className="mt-1 flex h-1.5 gap-[3px]">{own.slice(0, 4).map((t) => <span key={t.key} className={`size-1.5 rounded-full ${t.done ? 'bg-edge' : { now: 'bg-red', soon: 'bg-[#d97a1c]' }[heatOf(t)] ?? 'bg-[#8a8a8a]'}`} />)}</span>
            </button>
          )
        })}
      </div>
      <div className="mt-4 border-t border-line pt-3">
        <h3 className="text-[14px] leading-5 font-normal">{sameDay(picked, today) ? 'Today' : picked.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</h3>
        <DayList tasks={on(picked)} />
      </div>
      {open.length > 0 && <button type="button" onClick={save} className="mt-3 flex items-center gap-2 text-[13px] font-medium text-mute transition-colors hover:text-ink"><Icon path={icons.save} />Save to my calendar</button>}
    </section>
  )
}
