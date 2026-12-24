import { useEffect, useState } from 'react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import { Chip, Progress, Search, card, primary, quiet } from '../components/app.jsx'
import { Avatar, Icon, icons } from '../components/ui.jsx'
import { count } from '../lib/inbox.js'
import { jobViews, stages } from '../lib/jobs.js'
import { working } from '../lib/steps.js'

const Stage = ({ stage }) => <span className={`shrink-0 rounded-[7px] px-2 py-0.5 text-[12px] leading-[18px] font-medium ${stage.tone}`}>{stage.name}</span>
const typeName = { remote: 'Remote', hybrid: 'Hybrid', 'on-site': 'On-site' }

function Row({ job, active, onClick }) {
  return (
    <li>
      <button type="button" aria-current={active} onClick={onClick} className={`w-full rounded-[18px] border bg-paper p-4 text-left transition-colors ${active ? 'border-ink' : 'border-transparent hover:border-edge'}`}>
        <span className="flex items-start gap-3">
          <Avatar name={job.company} className="size-11 rounded-[13px] text-[17px]" />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] leading-5 font-semibold tracking-[-0.01em]">{job.title}</span>
            <span className="mt-0.5 block truncate text-[14px] leading-5 text-mute">{job.company}{job.location && `, ${job.location}`}</span>
          </span>
          <Stage stage={job.stage} />
        </span>
        <span className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3 text-[13px] leading-[18px]">
          <span className={`min-w-0 truncate ${job.next_step && !job.late ? 'font-medium' : 'text-mute'}`}>{job.next_step && !job.late ? job.next_step : job.emails[0]?.summary}</span>
          <span className="shrink-0 text-mute">{job.dueWhen && !job.late ? <span className="font-medium text-red">Due {job.dueWhen}</span> : <span className="inline-block first-letter:uppercase">{job.updatedWhen}</span>}</span>
        </span>
      </button>
    </li>
  )
}

/* Applied > In review > Interview > Offer. A closed job shows no path, only its end. */
function Path({ job }) {
  if (job.status === 'rejected') return <p className="mt-6 rounded-[14px] bg-red-tint px-4 py-3 text-[14px] text-red">This application is closed. The company did not continue.</p>
  const path = stages.slice(0, 4)
  const at = path.findIndex((s) => s.id === job.status)
  return (
    <ol className="mt-6 grid grid-cols-4 gap-1.5 text-[13px] leading-[18px]">
      {path.map((s, i) => (
        <li key={s.id} aria-current={i === at ? 'step' : undefined}>
          <span className={`mb-2 block h-1.5 rounded-full transition-colors ${i <= at ? 'bg-ink' : 'bg-well'}`} />
          <span className={i === at ? 'font-semibold' : i < at ? 'text-soft' : 'text-mute'}>{s.name}</span>
        </li>
      ))}
    </ol>
  )
}

function Detail({ job, onMove, onRemove, onBack }) {
  const [asking, setAsking] = useState(false)
  const facts = [[icons.pin, job.location], [icons.laptop, typeName[job.work_type]], [icons.coin, job.salary], [icons.clock, `Applied ${job.appliedWhen}`]].filter(([, text]) => text)
  return (
    <article className="px-5 pt-3 pb-32 lg:px-7 lg:pt-7">
      {/* The space at the end keeps the buttons above a toast. */}
      <button type="button" onClick={onBack} className="-ml-1 mb-2 flex h-11 items-center gap-1 text-[14px] text-soft lg:hidden"><Icon path={icons.back} />Back to list</button>
      <div className="flex items-start gap-4">
        <Avatar name={job.company} className="size-14 rounded-[16px] text-[22px]" />
        <div className="min-w-0 flex-1">
          <h2 className="text-[24px] leading-[29px] font-semibold tracking-[-0.03em] text-balance">{job.title}</h2>
          <p className="mt-0.5 text-[15px] leading-[22px] text-mute">{job.company}</p>
        </div>
        <Stage stage={job.stage} />
      </div>
      <ul className="mt-4 flex flex-wrap gap-2 text-[13px] text-soft">
        {facts.map(([icon, text]) => <li key={text} className="flex items-center gap-1.5 rounded-full bg-page px-3 py-1.5"><Icon path={icon} className="size-3.5" />{text}</li>)}
      </ul>

      <Path job={job} />

      {job.next_step && (
        <section className={`mt-6 rounded-[18px] p-5 ${job.late ? 'bg-page' : 'bg-ink text-white'}`}>
          <h3 className={`text-[13px] ${job.late ? 'text-mute' : 'text-[#b9bbbd]'}`}>{job.late ? 'This was the next step' : 'What to do next'}</h3>
          <p className="mt-1 text-[18px] leading-6 font-medium tracking-[-0.015em]">{job.next_step}</p>
          {job.dueWhen && <p className={`mt-1.5 text-[14px] ${job.late ? 'text-mute' : 'text-[#ffb488]'}`}>{job.late ? 'The date has passed: ' : 'Due '}{job.dueWhen}</p>}
        </section>
      )}

      <section className="mt-7">
        <h3 className="text-[16px] font-semibold tracking-[-0.015em]">About this job</h3>
        <p className="mt-2 text-[15px] leading-6 text-soft">{job.description ?? `The emails from ${job.company} do not describe the work. ${job.link ? 'Open the job page to read more.' : 'Look at the job ad where you applied.'}`}</p>
        {job.link && <a href={job.link} target="_blank" rel="noopener noreferrer" title={job.link} className={`mt-4 ${quiet}`}><Icon path={icons.open} />Open link from the email</a>}
      </section>

      <section className="mt-8">
        <h3 className="text-[16px] font-semibold tracking-[-0.015em]">{count(job.emails.length, 'email')} about this job</h3>
        <ol className="mt-3">
          {job.emails.map((e, i) => (
            <li key={e.id} className="relative flex gap-4 pb-5 last:pb-0">
              {i < job.emails.length - 1 && <span aria-hidden="true" className="absolute top-4 bottom-0 left-[5px] w-px bg-edge" />}
              <span aria-hidden="true" className={`relative mt-1.5 size-[11px] shrink-0 rounded-full border-2 ${i ? 'border-edge bg-paper' : 'border-ink bg-ink'}`} />
              <div className="min-w-0 flex-1 text-[14px] leading-[21px]">
                <p className="flex justify-between gap-3 text-[13px] text-mute"><span className="truncate">{e.sender}</span><span className="shrink-0">{e.when}</span></p>
                <p className="font-medium break-words">{e.subject}</p>
                <p className="text-soft">{e.summary}</p>
                {e.url && <a href={e.url} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-block text-[13px] font-medium underline underline-offset-4">Open in Gmail</a>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-3 border-t border-line pt-5">
        <label className="text-[13px] text-mute">
          Stage
          <select value={job.status} onChange={(e) => onMove(e.target.value)} className="mt-1.5 block h-10 min-w-40 cursor-pointer rounded-full border border-edge bg-paper px-3 text-[14px] text-ink hover:border-ink">
            {stages.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        {asking ? (
          <div className="flex flex-wrap items-center gap-2 text-[14px]"><span className="text-soft">Remove it from this list?</span><button type="button" onClick={onRemove} className={primary}>Remove</button><button type="button" onClick={() => setAsking(false)} className={quiet}>Keep</button></div>
        ) : <button type="button" onClick={() => setAsking(true)} className={quiet}><Icon path={icons.bin} />Remove</button>}
      </div>
    </article>
  )
}

/* Before the first run. It says plainly what will be read and where it goes. */
function Start({ gmail, step, startJobs }) {
  return (
    <main className="grid min-h-0 flex-1 place-items-center overflow-y-auto border-line px-4 py-10 lg:h-svh lg:border-l">
      <section aria-busy={Boolean(step)} className={`${card} w-full max-w-[560px] !p-8`}>
        <span className={`grid size-12 place-items-center rounded-[14px] bg-ink text-white ${step ? 'animate-pulse' : ''}`}><Icon path={icons.jobs} className="size-6" /></span>
        <div role="status">
          <h1 className="mt-5 text-[30px] leading-9 font-medium tracking-[-0.04em]">{step ? working(step, gmail) : 'Every job you applied for, in one list'}</h1>
          <p className="mt-3 text-[15px] leading-6 text-mute">
            {step ? 'This can take a few minutes. Please keep this page open.'
              : gmail ? 'I look for job emails from the last six months and read the newest 24. You get the company, the job, its stage, what to do next and what the emails say about the work.'
                : 'Gmail is not connected, so I use sample job emails to show you how it works.'}
          </p>
        </div>
        <Progress step={step} label="Job emails read" />
        {!step && (
          <>
            {gmail && <p className="mt-4 rounded-[14px] bg-page px-4 py-3 text-[14px] leading-[21px] text-soft">To find these details, the text of your job emails goes to Groq, the AI service. ARCMAIL saves the details, not the text.</p>}
            {gmail?.active === false ? <a href="/api/gmail/connect" className={`mt-6 ${primary}`}>Connect Gmail again</a> : <button type="button" onClick={() => startJobs(true)} className={`mt-6 ${primary}`}>Find my jobs</button>}
          </>
        )}
      </section>
    </main>
  )
}

export default function Jobs() {
  const { user, jobs, step, startJobs, moveJob, removeJob } = useOutletContext()
  const { gmail } = user
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  useEffect(() => { document.title = 'Jobs | ARCMAIL' }, [])
  if (!jobs.length) return <Start gmail={gmail} step={step} startJobs={startJobs} />

  const view = jobViews.find((v) => v.id === params.get('show')) ?? jobViews[0]
  const openId = params.has('job') ? Number(params.get('job')) : null
  const show = (id) => setParams((now) => { const next = new URLSearchParams(now); id === null ? next.delete('job') : next.set('job', id); return next }, { replace: id === null })
  const words = query.trim().toLowerCase()
  const found = jobs.filter((j) => view.match(j) && (!words || `${j.company} ${j.role} ${j.location ?? ''}`.toLowerCase().includes(words)))
  // Wide screens always show a job beside the list; phones open one only when tapped.
  const current = found.find((j) => j.id === openId) ?? found[0]

  return (
    <div className="flex min-h-0 flex-1 flex-col border-line lg:grid lg:h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:border-l">
      <main className="min-h-0 flex-1 overflow-y-auto px-4 pt-6 pb-10 sm:px-6 lg:h-svh">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-[30px] leading-9 font-medium tracking-[-0.04em]">Jobs</h1>
          <Search value={query} onChange={setQuery} label="Search jobs" />
        </div>
        <p role="status" className="mt-1 text-[14px] leading-5 text-mute">{step ? working(step, gmail) : `${count(jobs.length, 'application')} found in your emails`}</p>
        <Progress step={step} label="Job emails read" />
        <div role="group" aria-label="Filter by stage" className="mt-4 flex gap-1.5 max-lg:-mx-4 max-lg:overflow-x-auto max-lg:px-4 lg:flex-wrap">
          {jobViews.map((v) => <Chip key={v.id} name={v.name} count={jobs.filter(v.match).length} active={view.id === v.id} onClick={() => setParams(v.id === 'all' ? {} : { show: v.id })} />)}
        </div>
        <ul className="mt-4 space-y-2.5">{found.map((j) => <Row key={j.id} job={j} active={current?.id === j.id} onClick={() => show(j.id)} />)}</ul>
        {!found.length && <p className="py-14 text-center text-[14px] text-mute">{words ? `No jobs match "${query.trim()}".` : 'No jobs at this stage.'}</p>}
        {gmail?.active && (
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" disabled={Boolean(step)} onClick={() => startJobs()} className={quiet}><Icon path={icons.refresh} />Check for new job emails</button>
            <button type="button" disabled={Boolean(step)} onClick={() => startJobs(true)} title="Reads up to 24 older job emails from the last six months" className={quiet}>Look further back</button>
          </div>
        )}
      </main>
      <div className={`overflow-y-auto bg-paper lg:static lg:block lg:h-svh lg:border-l lg:border-line ${openId === null || !current ? 'hidden' : 'fixed inset-0 z-20'}`}>
        {current && <Detail key={current.id} job={current} onMove={(status) => moveJob(current.id, status)} onRemove={() => { removeJob(current.id); show(null) }} onBack={() => show(null)} />}
      </div>
    </div>
  )
}
