import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Avatar from '../components/app/Avatar.jsx'
import { ConnectGmail, GmailPill } from '../components/app/GmailAccount.jsx'
import { Open } from '../components/app/Open.jsx'
import { Due, Fact, Page, card, heading, quiet } from '../components/app/parts.jsx'
import { FitBars } from '../components/jobs/Fit.jsx'
import Sign, { signOf } from '../components/jobs/Sign.jsx'
import Briefing, { Start } from '../components/overview/Briefing.jsx'
import First from '../components/overview/First.jsx'
import Pipeline from '../components/overview/Pipeline.jsx'
import SortFlow from '../components/overview/SortFlow.jsx'
import Week from '../components/overview/Week.jsx'
import { Icon, icons } from '../components/ui.jsx'
import { describeRun } from '../lib/activity.js'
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

/* The user's own jobs on their path. Below it, what waits for them, what is going on and the open jobs that fit best. */
function Jobs() {
  const { jobs, making } = useApp()
  const { ready = [], mine = [], open = [] } = Object.fromEntries(sortJobs(jobs, null, '').map((part) => [part.id, part.jobs]))
  // What waits for a yes comes first.
  const going = [...ready, ...mine].slice(0, ready.length ? 3 : 2)
  const first = [...going, ...open.filter((j) => !j.warning).slice(0, 3 - going.length)]
  return (
    <Card title="Jobs" aside={jobs.length > 0 && <Link to="/jobs" className={all}>All {jobs.length}</Link>}>
      {jobs.length ? (
        <>
          <ol className="relative -mx-2 grid grid-cols-6 text-center text-[12px] leading-[18px] max-[360px]:text-[10px]">
            <span aria-hidden="true" className="absolute inset-x-[8.3%] top-4 h-px bg-edge" />
            {way.map((s) => {
              const n = jobs.filter((j) => j.status === s.id).length
              return <li key={s.id} className="relative"><span className={`mx-auto grid size-8 place-items-center rounded-full border-[1.5px] text-[13px] font-medium tabular-nums ${n ? 'border-ink bg-paper text-ink' : 'border-edge bg-paper text-mute'}`}>{n}</span><span className={`mt-1.5 block ${n ? 'font-medium' : 'text-mute'}`}>{s.name}</span></li>
            })}
          </ol>
          <ul className="mt-4 space-y-1.5">
            {first.map((j) => (
              <li key={j.id}>
                <Open to={`/jobs?job=${j.id}`} className="flex items-center gap-3 rounded-[14px] bg-page p-2 pr-3 transition-colors hover:bg-well">
                  <Avatar name={j.company} className="size-9 rounded-[10px] bg-white text-[14px]" />
                  <span className="min-w-0 flex-1"><span className="block truncate text-[14px] leading-5 font-medium">{j.title}</span><span className="block truncate text-[13px] leading-[18px] text-mute">{j.company}</span></span>
                  {signOf(j, making) ? <Sign job={j} /> : j.open && j.fit ? <span className="flex shrink-0 items-end gap-2 text-[14px] leading-4 font-medium tabular-nums"><FitBars fit={j.fit} />{j.score !== null && `${j.score}%`}</span>
                    : j.due ? <Due email={{ deadline: j.due }} />
                      : <span className={`shrink-0 rounded-[7px] px-2 py-0.5 text-[12px] leading-[18px] font-medium ${j.stage.tone}`}>{j.stage.name}</span>}
                </Open>
              </li>
            ))}
          </ul>
        </>
      ) : <Link to="/jobs" className={`${quiet} self-start`}><Icon path={icons.search} />Find jobs in my emails</Link>}
    </Card>
  )
}

/* If the last run stopped, the user can start it again from here. */
function Trouble() {
  const { runs, replies, step, startAgent, startJobs } = useApp()
  const last = runs.find((r) => r.state !== 'working')
  const run = last && describeRun(last, replies)
  if (!run?.trouble || step || !['inbox', 'jobs'].includes(run.kind)) return null
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-[16px] bg-red-tint p-3 pl-4 text-[14px] leading-5">
      <Icon path={icons.alert} className="size-[18px] text-red" /><p className="min-w-0 flex-1 basis-52">{run.reason}</p>
      <button type="button" onClick={() => (run.kind === 'jobs' ? startJobs() : startAgent())} className={`${quiet} !h-9 !text-[13px]`}>Try again</button>
    </div>
  )
}

function greeting() {
  const hour = new Date().getHours()
  return hour < 5 ? 'Good evening' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

export default function Overview() {
  const { user, emails, jobs, step, startAgent } = useApp()
  const { gmail } = user
  useEffect(() => { document.title = 'Home | ARCMAIL' }, [])
  const read = emails.filter((e) => e.read)
  return (
    <Page
      name={`${greeting()}, ${user.name.split(' ')[0]}`} chips={gmail ? <GmailPill /> : <Fact icon={icons.spark}>Sample emails</Fact>}
      action={(
        <>
          {read.length > 0 && <Briefing />}
          {gmail?.active && read.length > 0 && <button type="button" disabled={Boolean(step)} onClick={() => startAgent()} className={quiet}><Icon path={icons.refresh} />Check mail</button>}
          {!gmail && <ConnectGmail />}
        </>
      )}
    >
      {/* On phones the first task comes before the way of the emails, so nobody has to scroll to it. */}
      <div className="flex flex-col gap-4">
        <div className={read.length > 0 && !step ? 'max-sm:order-1' : ''}><Pipeline /></div>
        <Trouble />
        <Start />
        {read.length > 0 && <First />}
        {!read.length && jobs.length > 0 && <Jobs />}
        {read.length > 0 && (
          <div className="grid gap-4 max-sm:order-1 @4xl:grid-cols-2">
            <Card title="This week"><Week /></Card>
            <Jobs />
            <Card title="Every email finds its place" className="@4xl:col-span-2" aside={<Link to="/categories" className={all}>Edit</Link>}><SortFlow emails={read} /></Card>
          </div>
        )}
      </div>
    </Page>
  )
}
