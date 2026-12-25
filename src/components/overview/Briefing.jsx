import { Link } from 'react-router-dom'
import { byPoints, count, listed, when } from '../../lib/inbox.js'
import { working } from '../../lib/steps.js'
import { useApp } from '../../lib/store.jsx'
import { Progress, card, heading, primary, quiet } from '../app/parts.jsx'
import { Icon, LogoTile, icons } from '../ui.jsx'


/* The agent's report in its own words. It reads the emails here for the first time, too. */
export default function Briefing({ className = '' }) {
  const { user: { gmail }, emails, tasks, briefing, step, startAgent } = useApp()
  const byId = new Map(emails.map((e) => [e.id, e]))
  const read = emails.filter((e) => e.read)
  const waiting = emails.length - read.length
  const busy = step && !step.step.startsWith('jobs')
  const asked = read.filter((e) => e.needs_action)
  const finished = asked.filter((e) => e.done).length

  // Old briefings can speak about emails that are done or gone.
  const points = (briefing?.points ?? []).map((p) => ({ ...p, list: p.ids.map((id) => byId.get(id)).filter(Boolean) })).filter((p) => p.list.length)
  const critical = tasks.filter((e) => e.level === 'Critical')
  const headline = busy ? working(step, gmail)
    : !read.length ? 'I can read your emails and tell you what matters'
      : !tasks.length ? 'You have nothing to do'
        : briefing?.headline ?? (critical.length ? `${count(critical.length, 'email needs', 'emails need')} you first` : `${count(tasks.length, 'thing')} to do, nothing critical`)
  const note = busy ? 'This can take a minute or two. Please keep this page open.'
    : !read.length && gmail ? 'I never change or delete an email, and nothing is sent without your click. The sender, subject and a short preview of your last 30 emails go to Groq, the AI service. If an email needs an answer, its text goes there too.'
      : !read.length ? `I read these ${count(emails.length, 'sample email')}, sort them and prepare replies. This is what I will do with your own emails, too.`
        : tasks.length && !points.length ? `It starts with ${listed([...tasks].sort(byPoints).slice(0, 2).map((e) => e.sender))}.` : null

  return (
    <section aria-label="Your briefing" aria-busy={Boolean(busy)} className={`flex flex-col bg-paper ${card} ${className}`}>
      <div className="flex items-center gap-2.5 text-[14px] leading-5">
        <LogoTile className={`size-6 rounded-[7px] ${busy ? 'animate-pulse' : ''}`} />
        <span className="font-medium whitespace-nowrap">{busy ? 'I am working' : 'Your briefing'}</span>
        {!busy && briefing && <span className="ml-auto text-[13px] whitespace-nowrap text-mute first-letter:uppercase"><span className="max-sm:hidden">Written </span>{when(briefing.written_at)}</span>}
      </div>
      {/* Before the first reading the button stands beside the text, so it is on the first screen. */}
      <div className={read.length || busy ? 'contents' : 'xl:flex xl:items-end xl:justify-between xl:gap-10'}>
      <div role="status">
        <h2 className={`mt-3.5 ${heading}`}>{headline}</h2>
        {note && <p className="mt-1.5 max-w-[64ch] text-[14px] leading-[21px] text-pretty text-mute">{note}</p>}
      </div>
      <Progress step={step} label="Emails read" className="mt-4" />

      {!busy && points.length > 0 && (
        <ul className="mt-3.5 space-y-1.5">
          {points.map((p) => {
            const done = p.list.every((e) => e.done)
            const first = p.list.find((e) => !e.done) ?? p.list[0]
            return (
              <li key={p.text}>
                <Link to={`/inbox?email=${first.id}`} className={`group flex items-center gap-3 rounded-[14px] bg-page py-2 pr-3 pl-3.5 text-[14px] leading-5 transition-colors hover:bg-well ${done ? 'text-mute line-through' : ''}`}>
                  <span className="min-w-0 flex-1">{p.text}</span>
                  {p.list.length > 1 && <span className="shrink-0 rounded-[7px] bg-paper px-1.5 text-[12px] leading-5 tabular-nums" title={count(p.list.length, 'email')}>{p.list.length}</span>}
                  <Icon path={icons.next} className="size-4 text-mute transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      {!busy && gmail?.active !== false && (
        <div className="mt-auto flex shrink-0 flex-wrap items-center gap-2 pt-4">
          {waiting > 0 || !read.length
            ? <button type="button" disabled={Boolean(step)} onClick={() => startAgent()} className={primary}>{read.length ? `Read ${waiting} more` : 'Read my emails'}</button>
            : (
              <>
                {gmail && <button type="button" disabled={Boolean(step)} onClick={() => startAgent()} className={primary}><Icon path={icons.mail} />Check for new emails</button>}
                <button type="button" disabled={Boolean(step)} onClick={() => startAgent(true)} title="Reads all emails here from the start" className={quiet}><Icon path={icons.refresh} />Read again</button>
              </>
            )}
          {asked.length > 0 && (
            <p className="ml-auto flex min-w-40 items-center gap-3 text-[13px] leading-6 text-soft max-sm:ml-0 max-sm:w-full">
              <span className="shrink-0 tabular-nums">{finished} of {asked.length} done</span>
              <span aria-hidden="true" className="h-1.5 min-w-14 flex-1 overflow-hidden rounded-full bg-well"><span className="block h-full rounded-full bg-ink transition-[width] duration-500" style={{ width: `${(finished / asked.length) * 100}%` }} /></span>
            </p>
          )}
        </div>
      )}
      </div>
    </section>
  )
}
