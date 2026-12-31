import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { closeOf, heatOf, leftOf } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import { byUrgency } from '../../lib/tasks.js'
import Avatar from '../app/Avatar.jsx'
import { Open } from '../app/Open.jsx'
import { Check, Due, Level, Marks, Nothing, card, heading, primary, quiet, sheet, useNow } from '../app/parts.jsx'
import { ease } from '../motion.jsx'
import { Icon, icons } from '../ui.jsx'

const MORE = 5
// Critical, but its date does not show it yet.
const loud = (task) => heatOf(task) === 'now' && !['over', 'hot', 'now'].includes(task.due && closeOf(task.due))

/* The time until the first task is due, large enough to be seen before anything is read. The line shows how much of it is gone. */
function Clock({ task }) {
  const now = useNow()
  const close = closeOf(task.due, now)
  const tone = close === 'soon' ? 'text-amber' : close ? 'text-red' : 'text-ink'
  const gone = Math.min(1, Math.max(0.04, (now - task.date) / Math.max(1, task.due - task.date)))
  return (
    <div className={tone}>
      <p className="flex items-center gap-2.5 text-[34px] leading-10 tracking-[-0.045em] tabular-nums"><Icon path={icons.clock} className="size-7 [stroke-width:1.9]" />{leftOf(task.due, now)}</p>
      <span aria-hidden="true" className="mt-3 block h-1.5 overflow-hidden rounded-full bg-ink/[0.07]"><motion.span initial={{ scaleX: 0 }} animate={{ scaleX: gone }} transition={{ duration: 0.9, ease }} className="block h-full origin-left rounded-full bg-current" /></span>
    </div>
  )
}

/* One thing to do now, and the few that come after it. Everything opens beside this page. */
export default function First() {
  const { emails, tasks, changeTask } = useApp()
  const [first, ...rest] = [...tasks].sort(byUrgency)
  const asked = emails.filter((e) => e.read && e.needs_action)
  const finished = asked.filter((e) => e.done).length
  if (!first) {
    return <section className={`bg-paper ${card}`}><Nothing><span><Icon path={icons.check} className="mx-auto mb-2 size-7 text-ink" /><span className="block text-[18px] leading-6 text-ink">All done</span></span></Nothing></section>
  }
  const waits = first.reply?.status === 'waiting'
  const about = first.kind === 'email' ? emails.find((e) => e.id === first.id)?.summary : first.job?.role
  return (
    <div className={`${sheet} @4xl:grid-cols-2`}>
      <section aria-label="Do this first" className={`flex flex-col bg-paper ${card}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={first.key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.3, ease }} className="flex flex-1 flex-col">
            {first.due ? <Clock task={first} /> : <p className={`flex items-center gap-2 text-[22px] leading-8 tracking-[-0.03em] ${heatOf(first) === 'now' ? 'text-red' : 'text-ink'}`}><Icon path={heatOf(first) === 'now' ? icons.bang : icons.list} className="size-6" />{heatOf(first) === 'now' ? 'Critical' : 'Do this first'}</p>}
            <h2 className="mt-4 text-[20px] leading-7 tracking-[-0.03em] text-balance">{first.title}</h2>
            <p className="mt-2 flex items-center gap-2 text-[13px] leading-5 text-mute"><Avatar name={first.sender} className="size-6 rounded-[7px] text-[11px]" /><span className="truncate">{first.sender}</span>{loud(first) && first.due && <Level level="Critical" className="ml-1" />}</p>
            {about && <p className="mt-3 line-clamp-2 max-w-[60ch] text-[14px] leading-[21px] text-pretty text-soft">{about}</p>}
            <div className="mt-auto flex flex-wrap gap-2 pt-5">
              <Open to={first.to} className={primary}><Icon path={waits ? icons.pen : first.kind === 'email' ? icons.mail : icons.jobs} />{waits ? 'Check the reply' : 'Open'}</Open>
              <button type="button" onClick={() => changeTask(first, { done: true })} className={quiet}><Icon path={icons.check} />Done</button>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      <section aria-label="Next" className={`flex flex-col bg-paper ${card}`}>
        <div className="mb-2 flex items-center justify-between gap-4">
          <h2 className={heading}>Next</h2>
          {asked.length > 0 && <p className="flex items-center gap-2.5 text-[13px] text-mute tabular-nums"><span aria-hidden="true" className="h-1.5 w-16 overflow-hidden rounded-full bg-well"><span className="block h-full rounded-full bg-ink transition-[width] duration-500" style={{ width: `${(finished / asked.length) * 100}%` }} /></span>{finished} of {asked.length} done</p>}
        </div>
        <ul className="-mx-2">
          <AnimatePresence initial={false} mode="popLayout">
            {rest.slice(0, MORE).map((t) => (
              <motion.li key={t.key} layout="position" exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.25, ease }} className="flex items-center rounded-[14px] transition-colors hover:bg-page">
                <Check email={t} onDone={() => changeTask(t, { done: true })} />
                <Open to={t.to} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 py-2 pr-2.5 pl-0.5">
                  <span title={`${t.title} ${t.sender}`} className="min-w-0 flex-1 truncate text-[14px] leading-5">{t.title}</span><Marks email={t} />
                  {loud(t) && (t.due ? <span title="Critical" className="grid size-[22px] shrink-0 place-items-center rounded-[8px] bg-red-tint text-red"><Icon path={icons.bang} className="size-3 [stroke-width:2.6]" /><span className="sr-only">Critical</span></span> : <Level level="Critical" />)}<Due email={t} />
                </Open>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        {!rest.length && <Nothing>Nothing after this.</Nothing>}
        {rest.length > MORE && <Link to="/tasks" className="mt-auto self-start pt-2 text-[14px] font-medium underline underline-offset-4">All {tasks.length} tasks</Link>}
      </section>
    </div>
  )
}
