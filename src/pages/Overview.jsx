import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Link, useOutletContext, useSearchParams } from 'react-router-dom'
import Briefing from '../components/Briefing.jsx'
import { notify } from '../components/Toaster.jsx'
import { card, primary, quiet } from '../components/app.jsx'
import { ease } from '../components/motion.jsx'
import { Avatar, GmailMark, Icon, icons } from '../components/ui.jsx'
import { categories } from '../data/categories.js'
import { count, countBy, levels, views } from '../lib/inbox.js'
import { stages } from '../lib/jobs.js'

const levelColor = { Urgent: '#bd3020', Important: '#e8912d', Normal: '#9b9d99', Low: '#d3d3cf' }

function Card({ title, aside, className = '', children }) {
  return (
    <section className={`flex flex-col ${card} ${className}`}>
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="text-[16px] leading-5 font-semibold tracking-[-0.015em]">{title}</h2>
        {aside && <span className="shrink-0 text-[13px] text-mute">{aside}</span>}
      </div>
      {children}
    </section>
  )
}

const Nothing = ({ children }) => <p className="grid flex-1 place-items-center py-6 text-center text-[14px] text-mute">{children}</p>

function Tile({ label, value, note, to, alert }) {
  return (
    <Link to={to} className="group bg-paper p-5 transition-colors hover:bg-[#fafaf9]">
      <span className="flex items-center justify-between text-[14px] leading-5 text-soft">{label}<Icon path={icons.next} className="size-4 text-mute opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" /></span>
      <span className={`mt-1 block text-[34px] leading-10 font-medium tracking-[-0.04em] tabular-nums ${alert && value ? 'text-red' : ''}`}>{value}</span>
      <span className="block text-[13px] leading-[18px] text-mute">{note}</span>
    </Link>
  )
}

/* Seven days with everything that has a date: emails and job applications together. */
function Week({ emails, jobs }) {
  const start = new Date().setHours(0, 0, 0, 0)
  const dated = [
    ...emails.filter(views.due.match).map((e) => ({ key: `e${e.id}`, at: new Date(e.deadline), title: e.todo ?? e.subject, about: e.sender, subject: e.subject, to: `/inbox?view=due&email=${e.id}` })),
    ...jobs.filter((j) => j.deadline && !j.late).map((j) => ({ key: `j${j.id}`, at: new Date(j.deadline), title: j.next_step ?? j.title, about: j.company, subject: j.emails[0]?.subject, to: `/jobs?job=${j.id}`, job: true })),
  ]
  // The same email can be in the inbox and behind a job. The job knows more, so it stays.
  const jobSubjects = new Set(dated.filter((d) => d.job).map((d) => d.subject))
  const items = dated.filter((d) => d.job || !jobSubjects.has(d.subject)).sort((a, b) => a.at - b.at)
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(start)
    date.setDate(date.getDate() + i)
    return { date, items: items.filter((x) => x.at.toDateString() === date.toDateString()) }
  })
  const [picked, setPicked] = useState(null)
  const current = picked ?? Math.max(0, days.findIndex((d) => d.items.length))
  const time = (d) => { const t = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); return t === '23:59' ? 'Any time' : t }

  return (
    <Card title="Your week" aside={new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} className="xl:self-start">
      <div role="group" aria-label="Days" className="grid grid-cols-7 gap-1">
        {days.map(({ date, items: own }, i) => (
          <button
            key={i} type="button" aria-pressed={current === i} onClick={() => setPicked(i)}
            aria-label={`${date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}, ${count(own.length, 'thing')} due`}
            className={`flex flex-col items-center rounded-[14px] py-2.5 text-[12px] leading-4 transition-colors ${current === i ? 'bg-ink text-white' : 'text-mute hover:bg-page'}`}
          >
            {date.toLocaleDateString('en-GB', { weekday: 'short' })}
            <span className={`mt-1 text-[17px] leading-6 font-medium ${current === i ? '' : 'text-ink'}`}>{date.getDate()}</span>
            <span className={`mt-1 size-1.5 rounded-full ${own.length ? 'bg-[#f4732a]' : 'bg-transparent'}`} />
          </button>
        ))}
      </div>
      <ul className="-mx-2 mt-3 flex-1">
        {days[current].items.map((x) => (
          <li key={x.key}>
            <Link to={x.to} className="flex gap-3 rounded-[12px] px-2 py-2.5 hover:bg-page">
              <span className="w-[62px] shrink-0 text-[13px] leading-5 text-mute tabular-nums">{time(x.at)}</span>
              <span className={`w-[3px] shrink-0 rounded-full ${x.job ? 'bg-violet' : 'bg-[#f4732a]'}`} />
              <span className="min-w-0"><span className="block text-[14px] leading-5 font-medium">{x.title}</span><span className="block truncate text-[13px] leading-[18px] text-mute">{x.about}</span></span>
            </Link>
          </li>
        ))}
      </ul>
      {!days[current].items.length && <Nothing>{current === 0 ? 'Nothing is due today.' : 'Nothing is due on this day.'}</Nothing>}
    </Card>
  )
}

function CategoryChart({ emails }) {
  const counts = countBy(emails, 'category')
  const rows = categories.map((c) => ({ ...c, count: counts[c.id] ?? 0 })).sort((a, b) => b.count - a.count)
  const most = Math.max(1, rows[0].count)
  return (
    <ul className="-mx-2 flex flex-1 flex-col justify-between">
      {rows.map((c, i) => (
        <li key={c.id}>
          <Link to={`/inbox?category=${c.id}`} className="group grid h-9 grid-cols-[7.8rem_1fr_4.6rem] items-center gap-3 rounded-[10px] px-2 text-[14px] hover:bg-page">
            <span className="flex items-center gap-2.5 text-soft group-hover:text-ink"><Icon path={c.icon} />{c.name}</span>
            <span aria-hidden="true" className="h-2.5">
              <motion.span
                initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.7, delay: i * 0.05, ease }}
                style={{ width: `${(c.count / most) * 100}%` }}
                className="block h-full origin-left rounded-r-[4px] bg-[#e8621c] transition-[width] duration-300"
              />
            </span>
            <span className="text-right tabular-nums"><span className="font-medium">{c.count}</span><span className="ml-1.5 inline-block w-9 text-mute">{Math.round((c.count / emails.length) * 100)}%</span></span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function DayChart({ emails }) {
  const [hover, setHover] = useState(null)
  const days = [...new Set(emails.map((e) => e.day))].reverse().slice(-8).map((day) => {
    const list = emails.filter((e) => e.day === day)
    return { day, count: list.length, urgent: list.filter((e) => e.level === 'Urgent').length }
  })
  const most = Math.max(...days.map((d) => d.count))
  return (
    <ul className="flex min-h-44 flex-1 items-stretch gap-1">
      {days.map((d, i) => (
        <li
          key={d.day} tabIndex={0} aria-label={`${d.day}: ${count(d.count, 'email')}, ${d.urgent} urgent`}
          onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
          className="relative flex flex-1 flex-col text-center"
        >
          <span className="flex flex-1 flex-col justify-end border-b border-edge">
            <span className="mb-1 text-[13px] leading-4 text-soft tabular-nums">{d.count}</span>
            <motion.span
              initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.6, delay: i * 0.05, ease }}
              style={{ height: `${(d.count / most) * 76}%` }}
              className={`mx-auto w-full max-w-6 origin-bottom rounded-t-[4px] transition-colors ${hover === i ? 'bg-[#b8480d]' : 'bg-[#e8621c]'}`}
            />
          </span>
          <span className="mt-1.5 truncate text-[12px] leading-4 text-mute">{d.day}</span>
          {hover === i && (
            <span role="presentation" className={`pointer-events-none absolute top-0 z-10 rounded-[10px] bg-ink px-3 py-2 text-left text-[13px] leading-[18px] whitespace-nowrap text-white shadow-float ${i < days.length / 2 ? 'left-0' : 'right-0'}`}>
              <span className="block font-medium">{d.day}</span>{count(d.count, 'email')}, {d.urgent} urgent
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}

function PrioritySplit({ emails }) {
  const counts = countBy(emails, 'level')
  if (!emails.length) return <Nothing>Everything is done.</Nothing>
  return (
    <>
      <div aria-hidden="true" className="flex h-3 gap-0.5">
        {levels.filter((l) => counts[l]).map((l) => (
          <span key={l} className="transition-[flex-grow] duration-500 first:rounded-l-[4px] last:rounded-r-[4px]" style={{ flexGrow: counts[l], flexBasis: 0, background: levelColor[l] }} />
        ))}
      </div>
      <ul className="mt-5 flex flex-1 flex-col justify-between gap-2.5 text-[14px]">
        {levels.map((l) => (
          <li key={l} className="flex items-center gap-2.5"><span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ background: levelColor[l] }} /><span className="text-soft">{l}</span><span className="ml-auto font-medium tabular-nums">{counts[l] ?? 0}</span></li>
        ))}
      </ul>
    </>
  )
}

function JobsCard({ jobs }) {
  const counts = countBy(jobs, 'status')
  return (
    <Card title="Job applications" aside={jobs.length ? <Link to="/jobs" className="font-medium text-ink underline underline-offset-4">Show all {jobs.length}</Link> : null}>
      {jobs.length ? (
        <>
          <ul className="grid grid-cols-5 gap-1.5 text-[12px] leading-4 text-mute">
            {stages.map((s) => <li key={s.id} className={`rounded-[12px] px-1 py-2.5 text-center ${counts[s.id] ? s.tone : 'bg-page'}`}><span className="block text-[19px] leading-6 font-medium tabular-nums">{counts[s.id] ?? 0}</span>{s.name}</li>)}
          </ul>
          <ul className="-mx-2 mt-3">
            {jobs.slice(0, 3).map((j) => (
              <li key={j.id}>
                <Link to={`/jobs?job=${j.id}`} className="flex items-center gap-3 rounded-[12px] px-2 py-2 hover:bg-page">
                  <Avatar name={j.company} />
                  <span className="min-w-0 flex-1"><span className="block truncate text-[14px] leading-5 font-medium">{j.title}</span><span className="block truncate text-[13px] leading-[18px] text-mute">{j.company}</span></span>
                  <span className={`shrink-0 rounded-[7px] px-2 py-0.5 text-[12px] font-medium ${j.stage.tone}`}>{j.stage.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-start justify-between gap-5">
          <p className="text-[14px] leading-[21px] text-mute">I can go through your job emails and make one list of every job you applied for, with its stage and what to do next.</p>
          <Link to="/jobs" className={quiet}>Open Jobs</Link>
        </div>
      )}
    </Card>
  )
}

/* What to say when Google sends the user back here. */
const failed = 'Gmail is not connected'
const answers = {
  connected: { variant: 'success', title: 'Gmail is connected', message: 'I can only read your emails. I never send or delete anything.' },
  denied: { variant: 'warning', title: failed, message: 'The access was not allowed.' },
  noscope: { variant: 'warning', title: failed, message: 'Please try again and tick the box that lets ARCMAIL read your emails.' },
  expired: { variant: 'warning', title: failed, message: 'The Google login took too long or was opened twice. Please try again.' },
  failed: { variant: 'error', title: failed, message: 'Google did not finish the login. Please try again.' },
  setup: { variant: 'error', title: failed, message: 'The Google keys are missing in backend/.env.' },
}

function AutoCheck({ auto, setAuto, checked }) {
  return (
    <button type="button" role="switch" aria-checked={auto} onClick={() => setAuto(!auto)} title="Looks for new emails every 5 minutes while ARCMAIL is open" className="flex h-10 items-center gap-2.5 rounded-full border border-edge bg-paper pr-4 pl-2.5 text-[14px] font-medium transition-colors hover:border-ink">
      <span className={`flex h-6 w-10 rounded-full p-0.5 transition-colors ${auto ? 'bg-green' : 'bg-[#b4b5b1]'}`}><span className={`size-5 rounded-full bg-white transition-transform ${auto ? 'translate-x-4' : ''}`} /></span>
      Check by itself
      {auto && checked && <span className="font-normal text-mute">{checked.ok ? `last at ${checked.at.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}` : 'failed, next try in 30 min'}</span>}
    </button>
  )
}

function GmailControl({ gmail, busy, started, disconnect, ...check }) {
  const [asking, setAsking] = useState(false)
  if (!gmail?.active) {
    // A normal link, because Google's login is a page of its own.
    return <a href="/api/gmail/connect" className={primary}><GmailMark className="h-3.5 w-[18px]" />{gmail ? 'Connect Gmail again' : 'Connect Gmail'}</a>
  }
  if (!asking) {
    return (
      <div className="flex flex-wrap gap-2">
        {started && <AutoCheck {...check} />}
        <button type="button" disabled={busy} onClick={() => setAsking(true)} className={quiet}>Disconnect Gmail</button>
      </div>
    )
  }
  return (
    <div className="flex flex-wrap items-center gap-2 text-[14px]">
      <span className="text-soft">Remove access and delete these emails and jobs from ARCMAIL?</span>
      <button type="button" onClick={() => { setAsking(false); disconnect() }} className={primary}>Disconnect</button>
      <button type="button" onClick={() => setAsking(false)} className={quiet}>Cancel</button>
    </div>
  )
}

function greeting() {
  const hour = new Date().getHours()
  return hour < 5 ? 'Good evening' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

export default function Overview() {
  const { user, emails: all, jobs, change, step, startAgent, disconnect, auto, setAuto, checked } = useOutletContext()
  const { gmail } = user
  const connected = gmail && (gmail.active ? `Connected to ${gmail.address}` : `Google ended the access to ${gmail.address}. Please connect again.`)
  const [params, setParams] = useSearchParams()
  useEffect(() => { document.title = 'Dashboard | ARCMAIL' }, [])
  const answer = answers[params.get('gmail')]
  useEffect(() => {
    if (!answer) return
    notify(answer)
    // Out of the address, so a reload does not say it again.
    setParams({}, { replace: true })
  }, [answer, setParams])

  const emails = all.filter((e) => e.read)
  const open = emails.filter((e) => !e.done)
  const urgent = emails.filter(views.urgent.match)
  const due = emails.filter(views.due.match).sort((a, b) => a.deadline.localeCompare(b.deadline))
  const todo = emails.filter(views.reply.match)

  return (
    <main className="relative min-h-0 flex-1 overflow-y-auto border-line px-4 pb-10 sm:px-6 lg:h-svh lg:border-l lg:px-8">
      <div aria-hidden="true" className="squares pointer-events-none absolute inset-x-0 top-0 h-64 [mask-image:linear-gradient(#000,transparent)]" />
      <header className="relative flex flex-wrap items-end justify-between gap-x-6 gap-y-4 pt-8 pb-6 lg:pt-10">
        <div className="min-w-0">
          <h1 className="text-[32px] leading-[1.1] font-medium tracking-[-0.045em] sm:text-[42px]">{greeting()}, {user.name.split(' ')[0]}</h1>
          <p role="status" className="mt-2 max-w-[60ch] text-[15px] leading-[22px] text-mute">
            {connected || 'These are sample emails. Connect Gmail to see your last 30. ARCMAIL sends the sender, subject and a short preview of each one to Groq, the AI service, when you start the agent.'}
          </p>
        </div>
        <GmailControl gmail={gmail} busy={Boolean(step)} started={emails.length > 0} disconnect={disconnect} auto={auto} setAuto={setAuto} checked={checked} />
      </header>

      <div className="relative space-y-4">
        {emails.length ? (
          <>
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[20px] bg-line shadow-[0_1px_2px_rgb(15_15_15/0.05)] xl:grid-cols-4">
              <Tile label="Urgent" value={urgent.length} note="Look at these first" to="/inbox?view=urgent" alert />
              <Tile label="Things to do" value={todo.length} note={`Out of ${count(open.length, 'open email')}`} to="/inbox?view=reply" />
              <Tile label="Due within 7 days" value={due.length} note={due.length ? `Next: ${due[0].dueWhen}` : 'No deadlines left'} to="/inbox?view=due" />
              <Tile label="Emails read" value={emails.length} note={`${emails.length - open.length} marked done`} to="/inbox" />
            </div>
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
              <Briefing emails={all} gmail={gmail} step={step} startAgent={startAgent} change={change} />
              <Week emails={emails} jobs={jobs} />
            </div>
            <div className="grid gap-4 xl:grid-cols-2">
              <JobsCard jobs={jobs} />
              <Card title="What your emails are about" aside={`Last ${emails.length} emails`}><CategoryChart emails={emails} /></Card>
            </div>
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
              <Card title="Emails per day" aside="Newest on the right"><DayChart emails={emails} /></Card>
              <Card title="Priority" aside={count(open.length, 'open email')}><PrioritySplit emails={open} /></Card>
            </div>
          </>
        ) : <Briefing emails={all} gmail={gmail} step={step} startAgent={startAgent} change={change} />}
      </div>
    </main>
  )
}
