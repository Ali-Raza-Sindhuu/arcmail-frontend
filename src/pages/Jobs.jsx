import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import AdSheet from '../components/jobs/AdSheet.jsx'
import Aside from '../components/jobs/Aside.jsx'
import CvSheet from '../components/jobs/CvSheet.jsx'
import { FitBars } from '../components/jobs/Fit.jsx'
import JobDetail from '../components/jobs/JobDetail.jsx'
import ProfileSheet from '../components/jobs/ProfileSheet.jsx'
import { Stations } from '../components/jobs/Way.jsx'
import { Due, Progress, Search, Split, card, primary, quiet } from '../components/app/parts.jsx'
import Avatar from '../components/app/Avatar.jsx'
import { DriveMark, Icon, icons } from '../components/ui.jsx'
import { count } from '../lib/inbox.js'
import { gaps, sortJobs, stageById } from '../lib/jobs.js'
import { working } from '../lib/steps.js'
import { useApp } from '../lib/store.jsx'

/* One job: what it is, and one sign for what matters most now. */
function Row({ job, active, onClick }) {
  const { making } = useApp()
  const { application } = job
  const sign = making[job.id] && !application ? 'Preparing' : application?.ready ? 'Ready' : application?.toSend ? 'Send it' : null
  return (
    <li>
      <button type="button" aria-current={active} onClick={onClick} className={`flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left transition-colors ${active ? 'bg-paper shadow-[0_1px_2px_rgb(15_15_15/0.08)]' : 'hover:bg-[#e0e0e0]'}`}>
        <Avatar name={job.company} className="size-10 rounded-[12px] text-[15px]" />
        <span className="min-w-0 flex-1"><span className="block truncate text-[14px] leading-5 font-medium">{job.title}</span><span className="block truncate text-[13px] leading-[19px] text-mute">{job.company}</span></span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          {job.warning ? <span className="inline-flex items-center gap-1 rounded-[8px] bg-red-tint px-2 py-0.5 text-[12px] leading-[18px] font-medium text-red"><Icon path={icons.alert} className="size-3.5" />Fake?</span> : (
            <>
              {sign ? <span className={`inline-flex items-center gap-1 rounded-[8px] bg-ink/[0.09] px-2 py-0.5 text-[12px] leading-[18px] font-medium ${sign === 'Preparing' ? 'animate-pulse' : ''}`}><Icon path={sign === 'Preparing' ? icons.pen : icons.send} className="size-3" />{sign}</span>
                : job.open && job.fit ? <span className="flex items-end gap-2" title={job.fit.words}><FitBars fit={job.fit} />{job.score !== null && <span className="text-[14px] leading-4 font-medium tabular-nums">{job.score}%</span>}</span>
                : !job.open && <span className={`rounded-[7px] px-2 py-0.5 text-[12px] leading-[18px] font-medium ${job.stage.tone}`}>{job.stage.name}</span>}
              {job.due && <Due email={{ deadline: job.due }} />}
            </>
          )}
        </span>
      </button>
    </li>
  )
}

/* What the user could learn next, counted from the open jobs. */
function Next({ jobs, onProfile }) {
  const { addSkill } = useApp()
  const open = jobs.filter((j) => j.open && j.fit).length
  const [top] = gaps(jobs).filter((g) => g.jobs > 1)
  if (!top) return null
  return (
    <div className="mt-4 rounded-[18px] bg-paper p-4 text-[14px] leading-[21px] shadow-[0_1px_2px_rgb(15_15_15/0.06)]">
      <p className="flex items-center gap-2"><Icon path={icons.spark} />Learn <span className="font-medium">{top.need}</span></p>
      <p className="mt-0.5 text-[13px] leading-[19px] text-mute">{top.jobs} of {count(open, 'open job')} ask for it</p>
      <div className="mt-3 flex gap-2"><button type="button" onClick={() => addSkill(top.need)} className={`${quiet} !h-9 !px-3.5 !text-[13px]`}>I know it</button><button type="button" onClick={onProfile} className="h-9 px-2 text-[13px] font-medium text-mute hover:text-ink">My profile</button></div>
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
          <h1 className="mt-3.5 text-[18px] leading-6 font-normal tracking-[-0.03em] text-balance">{step ? working(step, gmail) : 'Find the jobs in your emails'}</h1>
          {step && <p className="mt-1.5 text-[14px] leading-[21px] text-mute">Takes a few minutes. Keep this page open.</p>}
        </div>
        <Progress step={step} label="Job emails read" />
        {!step && (
          <>
            {gmail && <p className="mt-2 text-[13px] leading-[19px] text-mute">The text of your job emails goes to OpenAI or Groq, the AI services. ARCMAIL saves only the facts.</p>}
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

/* The user's main CV in Google Drive. Until there is one, this is the first thing to do. */
function CvButton({ onClick }) {
  const { user: { gmail, drive }, readingCv } = useApp()
  const missing = gmail && !drive
  const ended = drive && !drive.active
  return (
    <button type="button" onClick={onClick} aria-label={missing ? 'Add your CV' : 'Your CV'} title={drive?.file_name ?? 'Your CV'} className={`${missing ? primary : quiet} !h-9 !px-3.5 !text-[13px]`}>
      {ended ? <Icon path={icons.alert} className="size-4 text-red" /> : <DriveMark className={`size-3.5 ${readingCv ? 'animate-pulse' : ''}`} />}{missing ? 'Add CV' : 'CV'}
    </button>
  )
}

export default function Jobs() {
  const { user, jobs, profile, step, startJobs } = useApp()
  const { gmail } = user
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  // The open sheet: "profile", "cv", "new", or the job an ad belongs to.
  const [sheet, setSheet] = useState(null)
  useEffect(() => { document.title = 'Jobs | ARCMAIL' }, [])

  const stage = stageById[params.get('show')]?.id ?? null
  const set = (next, options) => setParams((now) => { const all = new URLSearchParams(now); for (const [key, value] of Object.entries(next)) value ? all.set(key, value) : all.delete(key); return all }, options)
  const show = (id) => set({ job: id && String(id) }, { replace: !id })
  const sheets = (
    <>
      {sheet === 'profile' && <ProfileSheet onClose={() => setSheet(null)} />}
      {sheet === 'cv' && <CvSheet onClose={() => setSheet(null)} />}
      {sheet && sheet !== 'profile' && sheet !== 'cv' && <AdSheet job={sheet === 'new' ? null : sheet} onClose={() => setSheet(null)} onRead={(id) => { setSheet(null); set({ job: String(id), show: null }) }} />}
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
        detail={current ? <JobDetail key={current.id} job={current} onBack={() => show(null)} onProfile={() => setSheet('profile')} onAd={() => setSheet(current)} /> : <p className="m-auto max-w-[34ch] p-8 text-center text-[14px] leading-[21px] text-mute">Pick a job</p>}
      >
        {/* The steps and the search stay, only the jobs below them scroll. A phone on its side has no room for that, so there everything scrolls. */}
        <div className="flex min-h-0 flex-1 flex-col max-lg:[@media(max-height:480px)]:block max-lg:[@media(max-height:480px)]:overflow-y-auto">
          <header className="shrink-0 px-4 pt-5 pb-2 lg:px-5">
            <div className="flex items-center gap-2">
              <h1 className="mr-auto text-[20px] leading-7 font-normal tracking-[-0.03em]">Jobs</h1>
              <CvButton onClick={() => setSheet('cv')} />
              <button type="button" onClick={() => setSheet('profile')} className={`${profile || gmail ? quiet : primary} !h-9 !px-3.5 !text-[13px]`}><Icon path={icons.person} />Profile</button>
              <button type="button" onClick={() => setSheet('new')} aria-label="Add a job" title="Paste a job ad" className="grid size-9 shrink-0 place-items-center rounded-full border border-edge bg-paper transition-colors hover:border-ink"><Icon path={icons.plus} /></button>
            </div>
            {step && <p role="status" className="mt-1 text-[14px] leading-5 text-mute">{working(step, gmail)}</p>}
            <Progress step={step} label="Job emails read" />
            <div className="mt-5"><Stations jobs={jobs} value={stage} onPick={(id) => set({ show: id, job: null }, { replace: true })} /></div>
            <Search value={query} onChange={setQuery} label="Search" className="mt-4" />
          </header>
          {/* Another step starts at the top of its list again. */}
          <div key={stage ?? 'all'} className="relative min-h-0 flex-1 overflow-y-auto px-4 pb-32 max-lg:[@media(max-height:480px)]:overflow-visible lg:px-3 lg:pb-6">
            {parts.map((part) => (
              <section key={part.id} aria-label={part.name} className="mb-3">
                <h2 className={`sticky top-0 z-10 flex items-center gap-2 bg-page px-3 pt-2.5 pb-1.5 text-[13px] leading-[18px] lg:bg-[#ebebeb] ${part.id === 'ready' ? 'font-medium' : 'text-mute'}`}>{part.name}{part.id === 'ready' && <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ink px-1 text-[11px] leading-none text-white tabular-nums">{part.jobs.length}</span>}</h2>
                <ul className="space-y-0.5">{part.jobs.map((j) => <Row key={j.id} job={j} active={current?.id === j.id} onClick={() => show(j.id)} />)}</ul>
              </section>
            ))}
            {!parts.length && <p className="py-12 text-center text-[14px] text-mute">{query.trim() ? `No jobs match "${query.trim()}".` : 'No jobs here.'}</p>}
            <div className="lg:px-2">
              {!stage && !query && <Next jobs={jobs} onProfile={() => setSheet('profile')} />}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {gmail?.active && <button type="button" disabled={Boolean(step)} onClick={() => startJobs()} className={`${quiet} !h-9 !text-[13px]`}><Icon path={icons.refresh} />Check mail</button>}
                {gmail?.active && <button type="button" disabled={Boolean(step)} onClick={() => startJobs(true)} title="Reads up to 24 older job emails" className={`${quiet} !h-9 !text-[13px]`}>Older emails</button>}
                <Aside />
                {over.map(([id, n]) => <button key={id} type="button" aria-pressed={stage === id} onClick={() => set({ show: stage === id ? null : id, job: null }, { replace: true })} className="h-9 px-2 text-[13px] font-medium text-mute underline-offset-4 transition-colors hover:text-ink hover:underline">{stage === id ? 'Show all jobs' : `${n} ${id === 'passed' ? 'not for you' : 'closed'}`}</button>)}
              </div>
            </div>
          </div>
        </div>
      </Split>
      {sheets}
    </>
  )
}
