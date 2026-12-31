import { useEffect } from 'react'
import { AnimatePresence } from 'motion/react'
import { Link, useSearchParams } from 'react-router-dom'
import Choice from '../components/Choice.jsx'
import { Nothing, Window, card, cells, primary } from '../components/app/parts.jsx'
import Month from '../components/tasks/Month.jsx'
import TaskRow from '../components/tasks/TaskRow.jsx'
import Timeline from '../components/tasks/Timeline.jsx'
import { Icon, icons } from '../components/ui.jsx'
import { byPoints, daysUntil } from '../lib/inbox.js'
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

const views = [['today', 'Now'], ['upcoming', 'Later'], ['done', 'Done']]
const nothing = { today: 'Nothing for today', upcoming: 'Nothing else', done: 'Nothing done yet' }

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
    today: [['Late', late], ['Today', now.filter((t) => t.due && !t.late).sort(byDate)], ['Critical', now.filter((t) => !t.due).sort(byPoints)]],
    upcoming: [...byDay(rest.filter((t) => t.due).sort(byDate), (t) => t.due), ['No date', rest.filter((t) => !t.due).sort(byPoints)]],
    done: byDay([...doneTasks].sort((a, b) => b.doneAt - a.doneAt), (t) => t.doneAt),
  }
  const sizes = { today: now.length, upcoming: rest.length, done: doneTasks.length }
  const asked = params.get('show')
  const view = groups[asked] ? asked : now.length || !rest.length ? 'today' : 'upcoming'
  const found = groups[view].filter(([, list]) => list.length)

  // A saved job can bring a task before the first email is read.
  const read = emails.some((e) => e.read) || tasks.length + doneTasks.length > 0
  return (
    <Window name="Tasks">
      {!read ? <Link to="/dashboard" className={`m-5 ${primary}`}>Read my emails first</Link> : (
        <div className={cells}>
          <Timeline tasks={tasks} />
          <div className={`${cells} @4xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]`}>
            <section aria-label="List of tasks" className={`flex min-h-72 flex-col bg-paper ${card}`}>
              <Choice label="Show" options={views.map(([id, name]) => [id, <span key={id}>{name}{sizes[id] > 0 && <span className={`ml-1.5 tabular-nums ${id === 'today' ? 'text-red' : 'text-mute'}`}>{sizes[id]}</span>}</span>])} value={view} onPick={(id) => setParams({ show: id }, { replace: true })} />
              <div key={view} className="mt-5 flex flex-1 flex-col gap-4">
                {found.map(([name, list]) => (
                  <section key={name} aria-label={name}>
                    <h2 className="mb-0.5 text-[13px] leading-5 font-normal text-mute">{name}</h2>
                    <ul className="-mx-2"><AnimatePresence initial={false} mode="popLayout">{list.map((t) => <TaskRow key={t.key} task={t} />)}</AnimatePresence></ul>
                  </section>
                ))}
                {!found.length && <Nothing><Icon path={icons.check} className="mx-auto mb-1.5 size-6 text-ink" />{nothing[view]}</Nothing>}
              </div>
            </section>
            <Month tasks={[...tasks, ...doneTasks]} />
          </div>
        </div>
      )}
    </Window>
  )
}
