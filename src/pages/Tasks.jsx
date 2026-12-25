import { useEffect } from 'react'
import { AnimatePresence } from 'motion/react'
import { Link, useSearchParams } from 'react-router-dom'
import Choice from '../components/Choice.jsx'
import { Nothing, Page, card, primary } from '../components/app/parts.jsx'
import Month from '../components/tasks/Month.jsx'
import TaskRow from '../components/tasks/TaskRow.jsx'
import Timeline from '../components/tasks/Timeline.jsx'
import { byPoints, count, daysUntil } from '../lib/inbox.js'
import { useApp } from '../lib/store.jsx'
import { byDate } from '../lib/tasks.js'

const dayName = (date) => {
  const days = daysUntil(date)
  return { [-1]: 'Yesterday', 0: 'Today', 1: 'Tomorrow' }[days] ?? date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: Math.abs(days) < 7 ? undefined : 'long' })
}
/* [["Tomorrow", [...]], ["Friday 27", [...]]] in the order the tasks come. */
function byDay(tasks, dateOf) {
  const days = new Map()
  for (const task of tasks) {
    const name = dayName(dateOf(task))
    days.set(name, [...(days.get(name) ?? []), task])
  }
  return [...days]
}

const views = [['today', 'Today'], ['upcoming', 'Upcoming'], ['done', 'Completed']]
const nothing = { today: 'Nothing has to happen today.', upcoming: 'Nothing else is waiting for you.', done: 'What you tick off is kept here.' }

/* Everything the emails ask the user to do. The agent finds the tasks; the user ticks them off or changes their dates. */
export default function Tasks() {
  const { emails, tasks, doneTasks } = useApp()
  const [params, setParams] = useSearchParams()
  useEffect(() => { document.title = 'Tasks | ARCMAIL' }, [])

  // What is late, due today, or lost if it waits.
  const now = tasks.filter((t) => (t.due ? t.late || daysUntil(t.due) <= 0 : t.level === 'Critical'))
  const rest = tasks.filter((t) => !now.includes(t))
  const late = now.filter((t) => t.late).sort(byDate)
  const groups = {
    today: [['Late', late], ['Due today', now.filter((t) => t.due && !t.late).sort(byDate)], ['No date, but critical', now.filter((t) => !t.due).sort(byPoints)]],
    upcoming: [...byDay(rest.filter((t) => t.due).sort(byDate), (t) => t.due), ['No date', rest.filter((t) => !t.due).sort(byPoints)]],
    done: byDay([...doneTasks].sort((a, b) => b.doneAt - a.doneAt), (t) => t.doneAt),
  }
  const sizes = { today: now.length, upcoming: rest.length, done: doneTasks.length }
  const asked = params.get('show')
  const view = groups[asked] ? asked : now.length || !rest.length ? 'today' : 'upcoming'
  const found = groups[view].filter(([, list]) => list.length)

  const read = emails.some((e) => e.read)
  const lead = !read ? 'I find your tasks while I read your emails. Start me on the overview.'
    : !tasks.length ? 'You have nothing to do. New tasks come here by themselves when I read your emails.'
      : `I took ${count(tasks.length, 'task')} out of your emails${tasks.some((t) => t.kind === 'job') ? ' and jobs' : ''}. ${late.length ? `${late.length} ${late.length === 1 ? 'is' : 'are'} late. ` : ''}When you answer in Gmail, I tick it off by myself.`

  return (
    <Page name="Tasks" lead={lead} action={!read && <Link to="/dashboard" className={primary}>Go to the overview</Link>}>
      {read && (
        <>
          <Timeline tasks={tasks} />
          <div className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <section aria-label="List of tasks" className={`flex min-h-72 flex-col bg-paper ${card}`}>
              <Choice label="Show" options={views.map(([id, name]) => [id, <span key={id}>{name}{sizes[id] > 0 && <span className="ml-1.5 text-mute tabular-nums">{sizes[id]}</span>}</span>])} value={view} onPick={(id) => setParams({ show: id }, { replace: true })} />
              <div key={view} className="mt-5 flex flex-1 flex-col gap-5">
                {found.map(([name, list]) => (
                  <section key={name} aria-label={name}>
                    <h2 className={`mb-1 text-[14px] leading-5 font-normal ${name === 'Late' ? 'text-ink' : 'text-mute'}`}>{name}</h2>
                    <ul className="-mx-2"><AnimatePresence initial={false} mode="popLayout">{list.map((t) => <TaskRow key={t.key} task={t} />)}</AnimatePresence></ul>
                  </section>
                ))}
                {!found.length && <Nothing>{nothing[view]}</Nothing>}
              </div>
            </section>
            <Month tasks={[...tasks, ...doneTasks]} />
          </div>
        </>
      )}
    </Page>
  )
}
