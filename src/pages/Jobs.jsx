import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import AdSheet from '../components/jobs/AdSheet.jsx'
import { FitBars } from '../components/jobs/Fit.jsx'
import JobDetail from '../components/jobs/JobDetail.jsx'
import ProfileSheet from '../components/jobs/ProfileSheet.jsx'
import { Stations } from '../components/jobs/Way.jsx'
import { Progress, Search, Split, card, primary, quiet } from '../components/app/parts.jsx'
import Avatar from '../components/app/Avatar.jsx'
import { Icon, icons } from '../components/ui.jsx'
import { count, listed } from '../lib/inbox.js'
import { gaps, sortJobs, stageById } from '../lib/jobs.js'
import { working } from '../lib/steps.js'
import { useApp } from '../lib/store.jsx'

/* The most useful short line about a job. */
function newsOf(job) {
  if (!job.open) return job.next_step && !job.late && !job.step_done_at ? job.next_step : job.appliedLast ? 'You sent your application' : job.emails[0]?.summary
  if (job.applyWhen && !job.applyLate) return `Apply until ${job.applyWhen}`
  if (job.fit) return job.fit.missing.length ? `Missing: ${job.fit.missing.join(', ')}` : 'You have everything they ask for'
  return job.needs.length ? `They want ${listed(job.needs.slice(0, 3).map((n) => n.need))}` : 'Only the title is known'
}

function Row({ job, active, onClick }) {
  return (
    <li>
      <button type="button" aria-current={active} onClick={onClick} className={`flex w-full gap-3 rounded-[16px] p-3 text-left transition-colors ${active ? 'bg-paper shadow-[0_1px_2px_rgb(15_15_15/0.08)]' : 'hover:bg-[#e0e0e0]'}`}>
        <Avatar name={job.company} className="size-11 rounded-[13px] text-[15px]" />
        <span className="min-w-0 flex-1">
          <span className="flex items-start gap-3">
            <span className="min-w-0 flex-1"><span className="block truncate text-[14px] leading-5 font-medium tracking-[-0.01em]">{job.title}</span><span className="block truncate text-[13px] leading-[19px] text-mute">{job.company}{job.location && `, ${job.location}`}</span></span>
            {job.open && job.fit ? <span className="flex shrink-0 items-end gap-2 pt-0.5" title={job.fit.words}><FitBars fit={job.fit} />{job.score !== null && <span className="text-[14px] leading-4 font-medium tabular-nums">{job.score}%</span>}</span>
              : !job.open && <span className={`shrink-0 rounded-[7px] px-2 py-0.5 text-[12px] leading-[18px] font-medium ${job.stage.tone}`}>{job.stage.name}</span>}
          </span>
          <span className="mt-1 flex items-center gap-3 text-[13px] leading-[18px] text-mute">
            {job.warning ? <span className="flex min-w-0 items-center gap-1.5 truncate font-medium text-ink"><Icon path={icons.alert} className="size-3.5" />It may be a fake</span>
              : <span className={`min-w-0 truncate ${job.applySoon && job.open ? 'font-medium text-ink' : ''}`}>{newsOf(job)}</span>}
            <span className="ml-auto shrink-0">{job.dueWhen && !job.late && !job.step_done_at && !job.over ? <span className="font-medium text-ink">Due {job.dueWhen}</span> : job.status === 'saved' ? 'Saved' : <span className="inline-block first-letter:uppercase">{job.lastWhen}</span>}</span>
          </span>
        </span>
      </button>
    </li>
  )
}

/* What the user could learn next, counted from the open jobs. */
function Next({ jobs, onProfile }) {
  const { addSkill } = useApp()
  const open = jobs.filter((j) => j.open && j.fit).length
  const [top, second] = gaps(jobs).filter((g) => g.jobs > 1)
  if (!top) return null
  return (
    <div className="mt-4 rounded-[18px] bg-paper p-4 text-[14px] leading-[21px] shadow-[0_1px_2px_rgb(15_15_15/0.06)]">
      <p className="font-medium">{top.need} would help you most</p>
      <p className="mt-0.5 text-[13px] leading-[19px] text-mute">{top.jobs} of your {count(open, 'open job')} ask for it, and your profile does not show it.{second && ` Next is ${second.need}, with ${second.jobs}.`}</p>
      <div className="mt-3 flex gap-2"><button type="button" onClick={() => addSkill(top.need)} className={`${quiet} !h-9 !px-3.5 !text-[13px]`}>I know it</button><button type="button" onClick={onProfile} className="h-9 px-2 text-[13px] font-medium text-mute hover:text-ink">Open my profile</button></div>
    </div>
  )
}

/* Before the first run. It says plainly what will be read and where it goes. */
function Start({ gmail, step, startJobs, onAd }) {
  return (
    <main className="relative grid min-h-0 flex-1 place-items-center overflow-y-auto px-4 pt-10 pb-32 lg:h-svh lg:pb-10">
      <div aria-hidden="true" className="squares pointer-events-none absolute inset-0 [mask-image:radial-gradient(closest-side,#000,transparent)]" />
      <section aria-busy={Boolean(step)} className={`relative w-full max-w-[560px] bg-paper ${card}`}>
        <span className={`grid size-9 place-items-center rounded-[11px] bg-well text-soft ${step ? 'animate-pulse' : ''}`}><Icon path={icons.jobs} className="size-[18px]" /></span>
        <div role="status">
          <h1 className="mt-3.5 text-[18px] leading-6 font-normal tracking-[-0.03em] text-balance">{step ? working(step, gmail) : 'Your job search, straight from your emails'}</h1>
          <p className="mt-1.5 text-[14px] leading-[21px] text-pretty text-soft">
            {step ? 'This can take a few minutes. Please keep this page open.'
              : `I find ${gmail ? 'the jobs you applied for in the last six months, and open jobs from alerts and recruiters' : 'jobs in sample emails, to show you how it works'}. You see what they ask for, how well it fits you, and what to do next.`}
          </p>
        </div>
        <Progress step={step} label="Job emails read" />
        {!step && (
          <>
            {gmail && <p className="mt-4 rounded-[14px] bg-page px-4 py-3 text-[14px] leading-[21px] text-soft">For this, the text of your job emails goes to Groq, the AI service. ARCMAIL saves the facts, not the text.</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {gmail?.active === false ? <a href="/api/gmail/connect" className={primary}>Connect Gmail again</a> : <button type="button" onClick={() => startJobs(true)} className={primary}>Find my jobs</button>}
              <button type="button" onClick={onAd} className={quiet}><Icon path={icons.copy} />Paste a job ad</button>
            </div>
          </>
        )}
      </section>
    </main>
  )
}

function lead(jobs, profile) {
  const open = jobs.filter((j) => j.open)
  const mine = jobs.filter((j) => !j.open && !j.over)
  const best = open.filter((j) => j.score !== null && !j.warning).sort((a, b) => b.score - a.score)[0]
  const parts = [mine.length && `${count(mine.length, 'application')} going on`, open.length && `${count(open.length, 'job')} you could apply for`].filter(Boolean)
  if (!parts.length) return 'Nothing is open at the moment.'
  return `${parts.join(' and ')}. ${best && best.score >= 40 ? `${best.company} fits you best.` : !profile && open.length ? 'Add your profile, and I tell you which ones fit.' : ''}`
}

export default function Jobs() {
  const { user, jobs, profile, step, startJobs } = useApp()
  const { gmail } = user
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  // The open sheet: "profile", "new", or the job an ad belongs to.
  const [sheet, setSheet] = useState(null)
  useEffect(() => { document.title = 'Jobs | ARCMAIL' }, [])

  const stage = stageById[params.get('show')]?.id ?? null
  const set = (next, options) => setParams((now) => { const all = new URLSearchParams(now); for (const [key, value] of Object.entries(next)) value ? all.set(key, value) : all.delete(key); return all }, options)
  const show = (id) => set({ job: id && String(id) }, { replace: !id })
  const sheets = (
    <>
      {sheet === 'profile' && <ProfileSheet onClose={() => setSheet(null)} />}
      {sheet && sheet !== 'profile' && <AdSheet job={sheet === 'new' ? null : sheet} onClose={() => setSheet(null)} onRead={(id) => { setSheet(null); set({ job: String(id), show: null }) }} />}
    </>
  )
  if (!jobs.length) return <><Start gmail={gmail} step={step} startJobs={startJobs} onAd={() => setSheet('new')} />{sheets}</>

  const openId = Number(params.get('job'))
  const parts = sortJobs(jobs, stage, query)
  // Wide screens always show a job beside the list; phones open one only when tapped.
  const opened = jobs.find((j) => j.id === openId)
  const current = opened ?? parts[0]?.jobs[0]
  const over = ['rejected', 'passed'].map((id) => [id, jobs.filter((j) => j.status === id).length]).filter(([, n]) => n)

  return (
    <>
      <Split
        open={Boolean(opened)}
        detail={current ? <JobDetail key={current.id} job={current} onBack={() => show(null)} onProfile={() => setSheet('profile')} onAd={() => setSheet(current)} /> : <p className="m-auto max-w-[34ch] p-8 text-center text-[14px] leading-[21px] text-mute">Pick a job to see it here.</p>}
      >
        <div className="relative min-h-0 flex-1 overflow-y-auto px-4 pt-5 pb-32 lg:px-3 lg:pb-6">
          <div className="lg:px-2">
            <div className="flex items-center gap-2">
              <h1 className="mr-auto text-[20px] leading-7 font-normal tracking-[-0.03em]">Jobs</h1>
              <button type="button" onClick={() => setSheet('profile')} className={`${profile ? quiet : primary} !h-9 !px-3.5 !text-[13px]`}><Icon path={icons.person} />{profile ? 'Profile' : 'Add your profile'}</button>
              <button type="button" onClick={() => setSheet('new')} aria-label="Add a job" title="Paste a job ad" className="grid size-9 shrink-0 place-items-center rounded-full border border-edge bg-paper transition-colors hover:border-ink"><Icon path={icons.plus} /></button>
            </div>
            <p role="status" className="mt-1 text-[14px] leading-5 text-pretty text-mute">{step ? working(step, gmail) : lead(jobs, profile)}</p>
            <Progress step={step} label="Job emails read" />
            <div className="mt-5"><Stations jobs={jobs} value={stage} onPick={(id) => set({ show: id, job: null }, { replace: true })} /></div>
            <Search value={query} onChange={setQuery} label="Search jobs and skills" className="mt-4" />
          </div>
          {parts.map((part) => (
            <section key={part.id} aria-label={part.name} className="mt-5">
              <h2 className="px-3 pb-1.5 text-[13px] leading-[18px] text-mute">{part.name}</h2>
              <ul className="space-y-0.5">{part.jobs.map((j) => <Row key={j.id} job={j} active={current?.id === j.id} onClick={() => show(j.id)} />)}</ul>
            </section>
          ))}
          {!parts.length && <p className="py-12 text-center text-[14px] text-mute">{query.trim() ? `No jobs match "${query.trim()}".` : 'No jobs here.'}</p>}
          <div className="lg:px-2">
            {!stage && !query && <Next jobs={jobs} onProfile={() => setSheet('profile')} />}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {gmail?.active && <button type="button" disabled={Boolean(step)} onClick={() => startJobs()} className={`${quiet} !h-9 !text-[13px]`}><Icon path={icons.refresh} />Check for new job emails</button>}
              {gmail?.active && <button type="button" disabled={Boolean(step)} onClick={() => startJobs(true)} title="Reads up to 24 older job emails" className={`${quiet} !h-9 !text-[13px]`}>Look further back</button>}
              {over.map(([id, n]) => <button key={id} type="button" aria-pressed={stage === id} onClick={() => set({ show: stage === id ? null : id, job: null }, { replace: true })} className="h-9 px-2 text-[13px] font-medium text-mute underline-offset-4 transition-colors hover:text-ink hover:underline">{stage === id ? 'Show all jobs' : `${n} ${id === 'passed' ? 'not for you' : 'closed'}`}</button>)}
            </div>
          </div>
        </div>
      </Split>
      {sheets}
    </>
  )
}
