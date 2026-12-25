import { useState } from 'react'
import { count, heatOf } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import { byDate, dayAfter, sameDay } from '../../lib/tasks.js'
import DayList from '../tasks/DayList.jsx'

/* Seven days with everything that has a date. */
export default function Week() {
  const { tasks } = useApp()
  const today = new Date()
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = dayAfter(today, i)
    return { date, items: tasks.filter((t) => sameDay(t.due, date)).sort(byDate) }
  })
  const [picked, setPicked] = useState(null)
  const current = picked ?? Math.max(0, days.findIndex((d) => d.items.length))

  return (
    <>
      <div role="group" aria-label="Days" className="grid grid-cols-7 gap-1">
        {days.map(({ date, items }, i) => (
          <button
            key={i} type="button" aria-pressed={current === i} onClick={() => setPicked(i)}
            aria-label={`${date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}, ${count(items.length, 'thing')} due`}
            className={`flex flex-col items-center rounded-[12px] py-2 text-[12px] leading-4 transition-colors ${current === i ? 'bg-ink text-white' : 'text-mute hover:bg-page'}`}
          >
            {date.toLocaleDateString('en-GB', { weekday: 'short' })}
            <span className={`mt-1 text-[16px] leading-5 font-normal ${current === i ? '' : 'text-ink'}`}>{date.getDate()}</span>
            <span aria-hidden="true" className="mt-1.5 flex h-1.5 gap-[3px]">{items.slice(0, 3).map((t) => <span key={t.key} className={`size-1.5 rounded-full ${current === i ? 'bg-current' : { now: 'bg-red', soon: 'bg-[#d97a1c]' }[heatOf(t)] ?? 'bg-[#8a8a8a]'}`} />)}</span>
          </button>
        ))}
      </div>
      <DayList tasks={days[current].items} />
    </>
  )
}
