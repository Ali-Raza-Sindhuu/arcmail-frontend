import { useState } from 'react'
import { count, daysUntil, lasted, listed } from '../../lib/inbox.js'
import { working } from '../../lib/steps.js'
import { useApp } from '../../lib/store.jsx'
import Choice from '../Choice.jsx'
import { Nothing, card, heading, quiet } from '../app/parts.jsx'
import { Icon, icons } from '../ui.jsx'

const pictures = { inbox: icons.mail, jobs: icons.jobs, reply: icons.pen, cv: icons.person, rule: icons.rules, style: icons.pen, ask: icons.chat }
const dayName = (date) => ({ 0: 'Today', '-1': 'Yesterday' })[daysUntil(date)] ?? new Date(date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

const small = `${quiet} !h-8 shrink-0 !px-3 !text-[13px]`

/* Emails that no model could read. They do not hold up the others, and the user can have them tried again. */
function Lost({ list, name, onRetry }) {
  return (
    <div className="mt-2 flex items-center gap-3 rounded-[16px] bg-well p-2.5 pl-3.5 text-[14px] leading-5">
      <span className="min-w-0 flex-1"><span className="block font-medium text-ink">{count(list.length, name)} could not be read</span><span className="block truncate text-[13px] leading-[18px] text-soft">{listed(list.slice(0, 2).map((e) => e.subject))}</span></span>
      <button type="button" onClick={onRetry} className={small}>Try again</button>
    </div>
  )
}

/* Everything the agent did in the last 30 days, the newest first. What still waits for it stands above. */
export default function RunList({ runs, lostJobs, current, onPick }) {
  const { user, emails, step, startAgent, startJobs } = useApp()
  const [only, setOnly] = useState('all')
  const waiting = emails.filter((e) => !e.read && !e.tries).length
  const lost = emails.filter((e) => !e.read && e.tries)
  const trouble = runs.filter((r) => r.trouble)
  const shown = only === 'trouble' && trouble.length ? trouble : runs
  const days = [...new Set(shown.map((r) => dayName(r.started_at)))].map((day) => [day, shown.filter((r) => dayName(r.started_at) === day)])

  return (
    <section aria-label="History" className={`flex flex-col bg-paper xl:min-h-[31rem] ${card} !pb-3`}>
      <h2 className={heading}>What I did</h2>
      {step ? (
        <p role="status" className="mt-4 flex items-center gap-3 rounded-[16px] bg-page p-3 text-[14px] leading-5 font-medium"><span aria-hidden="true" className="size-2.5 shrink-0 animate-pulse rounded-full bg-ink" />{working(step, user.gmail)}</p>
      ) : (
        <div className="mt-2 empty:hidden">
          {waiting > 0 && <div className="mt-2 flex items-center gap-3 rounded-[16px] bg-page p-2.5 pl-3.5 text-[14px] leading-5"><span className="min-w-0 flex-1">{count(waiting, 'email waits', 'emails wait')} for me</span><button type="button" onClick={() => startAgent()} className={small}>Read {waiting === 1 ? 'it' : 'them'}</button></div>}
          {lost.length > 0 && <Lost list={lost} name="email" onRetry={() => startAgent()} />}
          {lostJobs.length > 0 && <Lost list={lostJobs} name="job email" onRetry={() => startJobs()} />}
        </div>
      )}
      {trouble.length > 0 && trouble.length < runs.length && <Choice label="Show" options={[['all', 'Everything'], ['trouble', `Trouble ${trouble.length}`]]} value={only} onPick={setOnly} className="mt-4" />}

      <div className="relative -mx-3 mt-3 min-h-0 flex-1 overflow-y-auto max-xl:max-h-[22rem] xl:max-h-none xl:basis-0">
        {days.map(([day, list]) => (
          <section key={day} aria-label={day}>
            <h3 className="sticky top-0 z-10 bg-paper px-3 py-1.5 text-[13px] leading-[18px] font-normal text-mute">{day}</h3>
            <ul>
              {list.map((run) => (
                <li key={run.id}>
                  <button type="button" aria-current={run.id === current?.id} onClick={() => onPick(run.id)} className={`flex w-full gap-3 rounded-[14px] px-3 py-2.5 text-left transition-colors ${run.id === current?.id ? 'bg-well' : 'hover:bg-page'}`}>
                    <span className={`grid size-8 shrink-0 place-items-center rounded-full ${run.trouble ? 'bg-well text-ink' : run.state === 'working' ? 'animate-pulse bg-well text-soft' : 'bg-page text-soft'}`}><Icon path={run.trouble ? icons.alert : pictures[run.kind]} /></span>
                    <span className="min-w-0 flex-1 text-[14px] leading-[19px]">
                      <span className="line-clamp-2">{run.trouble ? run.reason : run.story}</span>
                      <span className="block text-[13px] leading-[18px] text-mute">{run.when.split(' ').at(-1)}{run.auto && ', by itself'}{run.ms && !run.trouble ? `, ${lasted(run.ms)}` : ''}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {!runs.length && <Nothing>My first run will be written down here.</Nothing>}
      </div>
    </section>
  )
}
