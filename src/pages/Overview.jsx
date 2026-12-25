import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import CategoryIcon from '../components/app/CategoryIcon.jsx'
import { ConnectGmail, GmailPill } from '../components/app/GmailAccount.jsx'
import { Check, Due, Fact, Level, Nothing, Page, card, heading, quiet } from '../components/app/parts.jsx'
import Briefing from '../components/overview/Briefing.jsx'
import Pipeline from '../components/overview/Pipeline.jsx'
import SortFlow from '../components/overview/SortFlow.jsx'
import Week from '../components/overview/Week.jsx'
import { Levels, PerDay } from '../components/overview/charts.jsx'
import { FitBars } from '../components/jobs/Fit.jsx'
import Avatar from '../components/app/Avatar.jsx'
import { Icon, icons } from '../components/ui.jsx'
import { describeRun } from '../lib/activity.js'
import { byPoints, count, when } from '../lib/inbox.js'
import { sortJobs, way } from '../lib/jobs.js'
import { useApp } from '../lib/store.jsx'

const all = 'shrink-0 text-[14px] font-medium underline underline-offset-4'

function Card({ title, aside, className = '', children }) {
  return (
    <section className={`flex flex-col ${card} bg-paper ${className}`}>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2"><h2 className={heading}>{title}</h2>{aside}</div>
      {children}
    </section>
  )
}

/* The most important tasks. They can be ticked off here. */
function Attention({ className }) {
  const { tasks, briefing, changeTask } = useApp()
  // About as many as fit beside the briefing, so neither box has an empty end.
  const first = [...tasks].sort(byPoints).slice(0, Math.min(6, Math.max(4, (briefing?.points.length ?? 0) + 1)))
  return (
    <Card title="Needs your attention" className={className} aside={tasks.length > first.length && <Link to="/tasks" className={all}>Show all {tasks.length}</Link>}>
      <ul className="-mx-2">
        {first.map((t) => (
          <li key={t.key} className="flex items-center rounded-[14px] transition-colors hover:bg-page">
            <Check email={t} onDone={() => changeTask(t, { done: true })} />
            <Link to={t.to} className="flex min-w-0 flex-1 gap-x-3 gap-y-1.5 py-2.5 pr-2.5 pl-0.5 max-sm:flex-col max-sm:items-start sm:items-center">
              <span className="min-w-0 flex-1 max-sm:w-full">
                <span className="block text-[14px] leading-5 font-medium">{t.title}</span>
                <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[13px] leading-[17px] text-mute"><CategoryIcon name={t.icon} className="size-3.5" /><span className="truncate">{t.sender}{t.reply?.status === 'waiting' && ', reply ready'}</span></span>
              </span>
              {t.due ? <Due email={t} /> : t.level === 'Critical' && <Level level={t.level} />}
            </Link>
          </li>
        ))}
      </ul>
      {!first.length && <Nothing>Nothing needs you right now.</Nothing>}
    </Card>
  )
}

/* What the agent did lately, one sentence for each run. */
function Activity({ className }) {
  const { runs, replies, jobs, startAgent, startJobs, step } = useApp()
  const finished = runs.filter((r) => r.state !== 'working').slice(0, jobs.length ? 5 : 3)
  return (
    <Card title="What I did lately" className={className} aside={runs.length > 0 && <Link to="/activity" className={all}>Show how</Link>}>
      <ol>
        {finished.map((run, i) => {
          const failed = run.state !== 'done'
          return (
            <li key={run.id} className="relative flex gap-3.5 pb-3 last:pb-0">
              {i < finished.length - 1 && <span aria-hidden="true" className="absolute top-8 bottom-0 left-4 w-px bg-line" />}
              <span className={`grid size-8 shrink-0 place-items-center rounded-full ${failed ? 'bg-well text-ink' : 'bg-page text-soft'}`}><Icon path={failed ? icons.alert : run.kind === 'jobs' ? icons.jobs : icons.mail} /></span>
              <div className="min-w-0 flex-1 text-[14px] leading-5">
                <Link to={`/activity?run=${run.id}`} className="block text-pretty underline-offset-4 hover:underline">{describeRun(run, replies).trouble ? describeRun(run, replies).reason : describeRun(run, replies).story}</Link>
                <p className="mt-0.5 text-[13px] leading-[18px] text-mute"><span className="inline-block first-letter:uppercase">{when(run.started_at)}</span>{run.auto && ', by itself'}</p>
              </div>
              {failed && i === 0 && ['inbox', 'jobs'].includes(run.kind) && <button type="button" disabled={Boolean(step)} onClick={() => (run.kind === 'jobs' ? startJobs() : startAgent())} className={`${quiet} !h-8 !px-3 !text-[13px]`}>Try again</button>}
            </li>
          )
        })}
      </ol>
      {!finished.length && <Nothing>My next run will be written down here.</Nothing>}
    </Card>
  )
}

/* The user's own jobs on their path. Below it, what is going on and the open jobs that fit best. */
function Jobs({ className }) {
  const { jobs } = useApp()
  const { mine = [], open = [] } = Object.fromEntries(sortJobs(jobs, null, '').map((part) => [part.id, part.jobs]))
  const going = mine.slice(0, 2)
  const first = [...going, ...open.filter((j) => !j.warning).slice(0, 3 - going.length)]
  return (
    <Card title={mine.length ? count(mine.length, 'job application') : open.length ? count(open.length, 'open job') : 'Your job search'} className={className} aside={jobs.length > 0 && <Link to="/jobs" className={all}>Show all jobs</Link>}>
      {jobs.length ? (
        <>
          <ol className="relative -mx-2 grid grid-cols-6 text-center text-[12px] leading-[18px] max-[360px]:text-[10px] sm:text-[13px]">
            <span aria-hidden="true" className="absolute inset-x-[8.3%] top-4 h-px bg-edge" />
            {way.map((s) => {
              const n = jobs.filter((j) => j.status === s.id).length
              return <li key={s.id} className="relative"><span className={`mx-auto grid size-8 place-items-center rounded-full border-[1.5px] text-[13px] font-medium tabular-nums ${n ? 'border-ink bg-paper text-ink' : 'border-edge bg-paper text-mute'}`}>{n}</span><span className={`mt-1.5 block ${n ? 'font-medium' : 'text-mute'}`}>{s.name}</span></li>
            })}
          </ol>
          <ul className="mt-4 space-y-1.5">
            {first.map((j) => (
              <li key={j.id}>
                <Link to={`/jobs?job=${j.id}`} className="flex items-center gap-3 rounded-[14px] bg-page p-2 pr-3 transition-colors hover:bg-well">
                  <Avatar name={j.company} className="size-9 rounded-[10px] bg-white text-[14px]" />
                  <span className="min-w-0 flex-1"><span className="block truncate text-[14px] leading-5 font-medium">{j.title}</span><span className="block truncate text-[13px] leading-[18px] text-mute">{j.company}</span></span>
                  {j.open && j.fit ? <span className="flex shrink-0 items-end gap-2 text-[14px] leading-4 font-medium tabular-nums"><FitBars fit={j.fit} />{j.score !== null && `${j.score}%`}</span>
                    : <span className={`shrink-0 rounded-[7px] px-2 py-0.5 text-[12px] leading-[18px] font-medium ${j.stage.tone}`}>{j.stage.name}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="flex flex-col items-start gap-3.5">
          <p className="max-w-[64ch] text-[14px] leading-[21px] text-soft">I can go through your job emails and make one list: the jobs you applied for, and open jobs with what they ask for and how well they fit you.</p>
          <Link to="/jobs" className={quiet}>Find my jobs</Link>
        </div>
      )}
    </Card>
  )
}

function greeting() {
  const hour = new Date().getHours()
  return hour < 5 ? 'Good evening' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

export default function Overview() {
  const { user, emails, tasks } = useApp()
  const { gmail } = user
  useEffect(() => { document.title = 'Overview | ARCMAIL' }, [])

  const read = emails.filter((e) => e.read)
  const open = read.filter((e) => !e.done)
  const due = tasks.filter((t) => t.dueRank >= 0).length
  const calm = open.filter((e) => !e.needs_action).length
  const lead = !gmail ? 'These are sample emails, so you can look around. Connect Gmail to see your own.'
    : !read.length ? 'Your emails are here. Let me read them and I tell you what needs you.'
      : tasks.length ? `${count(tasks.length, 'thing needs', 'things need')} you${due ? `, and ${due} of them ${due === 1 ? 'is' : 'are'} due this week` : ''}.${calm ? ` ${count(calm, 'email')} can wait.` : ''}`
        : 'Nothing needs you. Enjoy the quiet.'

  return (
    <Page name={`${greeting()}, ${user.name.split(' ')[0]}`} lead={lead} chips={gmail ? <GmailPill /> : <Fact icon={icons.spark} color="bg-ink">Sample emails</Fact>} action={!gmail && <ConnectGmail />}>
      <Pipeline />
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Briefing className={read.length ? '' : 'xl:col-span-2'} />
        {read.length > 0 && (
          <>
            <Attention />
            <Card title="Every email finds its place" className="xl:col-span-2" aside={<Link to="/categories" className={all}>Change categories</Link>}><SortFlow emails={read} /></Card>
            <Card title="Due this week"><Week /></Card>
            <Card title={count(open.length, 'open email')} aside={<Link to="/priority" className={all}>Show by priority</Link>}>{open.length ? <Levels emails={open} /> : <Nothing>Everything is done.</Nothing>}</Card>
            <Jobs />
            <Activity />
            <Card title="Emails per day" className="xl:col-span-2" aside={<span className="shrink-0 text-[13px] text-mute">Newest on the right</span>}><PerDay emails={emails} /></Card>
          </>
        )}
      </div>
    </Page>
  )
}
