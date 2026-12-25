import { heatOf, timeOf } from '../../lib/inbox.js'
import { wholeDay } from '../../lib/tasks.js'
import { Open } from '../app/Open.jsx'
import { Nothing } from '../app/parts.jsx'

/* The tasks of one day by their time. A part of the week and of the calendar. */
export default function DayList({ tasks }) {
  if (!tasks.length) return <Nothing>Nothing due</Nothing>
  return (
    <ul className="-mx-2 mt-3">
      {tasks.map((t) => (
        <li key={t.key}>
          <Open to={t.to} className={`flex gap-3 rounded-[12px] px-2 py-2.5 transition-colors hover:bg-page ${t.done ? 'opacity-55' : ''}`}>
            <span className="w-[62px] shrink-0 text-[13px] leading-5 text-mute tabular-nums">{t.done ? 'Done' : wholeDay(t.due) ? 'Any time' : timeOf(t.due)}</span>
            <span className="w-[3px] shrink-0 rounded-full" style={{ background: { now: '#bd3020', soon: '#d97a1c' }[heatOf(t)] ?? t.look.bar }} />
            <span className="min-w-0"><span className="block text-[14px] leading-5 font-medium">{t.title}</span><span className="block truncate text-[13px] leading-[18px] text-mute">{t.sender}</span></span>
          </Open>
        </li>
      ))}
    </ul>
  )
}
