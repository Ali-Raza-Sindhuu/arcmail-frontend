import { useState } from 'react'
import { count } from '../../lib/inbox.js'
import { gaps, sortJobs, stageById } from '../../lib/jobs.js'
import { useApp } from '../../lib/store.jsx'
import Avatar from '../app/Avatar.jsx'
import { Due, Search, quiet } from '../app/parts.jsx'
import { Icon, icons } from '../ui.jsx'
import Aside from './Aside.jsx'
import { Pair } from './Desk.jsx'
import { FitBars } from './Fit.jsx'
import JobDetail from './JobDetail.jsx'
import Sign, { signOf } from './Sign.jsx'
import { Stations } from './Way.jsx'

/* One job: what it is, and one sign for what matters most now. */
function Row({ job, active, onClick }) {
  const { making } = useApp()
  return (
    <li>
      <button type="button" aria-current={active} onClick={onClick} className={`flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left transition-colors ${active ? 'bg-page' : 'hover:bg-page/60'}`}>
        <Avatar name={job.company} className="size-10 rounded-[12px] text-[15px]" />
        <span className="min-w-0 flex-1"><span className="block truncate text-[14px] leading-5 font-medium">{job.title}</span><span className="block truncate text-[13px] leading-[19px] text-mute">{job.company}</span></span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          {job.warning ? <span className="inline-flex items-center gap-1 rounded-[8px] bg-red-tint px-2 py-0.5 text-[12px] leading-[18px] font-medium text-red"><Icon path={icons.alert} className="size-3.5" />Fake?</span> : (
            <>
              {signOf(job, making) ? <Sign job={job} />
                : job.open && job.fit ? <span className="flex items-end gap-2" title={job.fit.words}><FitBars fit={job.fit} />{job.score !== null && <span className="text-[14px] leading-4 font-medium tabular-nums">{job.score}%</span>}</span>
                : !job.open && <span className={`rounded-[7px] px-2 py-0.5 text-[12px] leading-[18px] font-medium ${job.status === 'offer' ? job.stage.tone : 'bg-ink/[0.08] text-soft'}`}>{job.stage.name}</span>}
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
    <div className="mt-4 rounded-[16px] bg-page p-4 text-[14px] leading-[21px]">
      <p className="flex items-center gap-2"><Icon path={icons.spark} />Learn <span className="font-medium">{top.need}</span></p>
      <p className="mt-0.5 text-[13px] leading-[19px] text-mute">{top.jobs} of {count(open, 'open job')} ask for it</p>
      <div className="mt-3 flex gap-2"><button type="button" onClick={() => addSkill(top.need)} className={`${quiet} !h-9 !px-3.5 !text-[13px]`}>I know it</button><button type="button" onClick={onProfile} className="h-9 px-2 text-[13px] font-medium text-mute hover:text-ink">My profile</button></div>
    </div>
  )
}

/* All jobs of the user in one list, with the open one beside it. */
export default function JobList({ params, set, onSheet, side, unread }) {
  const { user: { gmail }, jobs, step, startJobs } = useApp()
  const [query, setQuery] = useState('')
  const stage = stageById[params.get('show')]?.id ?? null
  const show = (id) => set({ job: id && String(id) }, { replace: !id })
  const parts = sortJobs(jobs, stage, query)
  // Wide screens always show a job beside the list; phones open one only when tapped.
  const opened = jobs.find((j) => j.id === Number(params.get('job')))
  const current = opened ?? parts[0]?.jobs[0]
  const over = ['rejected', 'passed'].map((id) => [id, jobs.filter((j) => j.status === id).length]).filter(([, n]) => n)
  return (
    <Pair
      open={Boolean(opened)}
      detail={current ? <JobDetail key={current.id} job={current} onBack={() => show(null)} onProfile={() => onSheet('profile')} onAd={() => onSheet(current)} /> : <p className="m-auto max-w-[34ch] p-8 text-center text-[14px] leading-[21px] text-mute">Pick a job</p>}
    >
      {/* The steps and the search stay, only the jobs below them scroll. A phone on its side has no room for that, so there everything scrolls. */}
      <div className="flex min-h-0 flex-1 flex-col max-lg:[@media(max-height:480px)]:block max-lg:[@media(max-height:480px)]:overflow-y-auto">
        <div className="shrink-0 px-4 pt-1 pb-2 lg:px-5 lg:pt-4">
          <Stations jobs={jobs} value={stage} onPick={(id) => set({ show: id, job: null }, { replace: true })} />
          <div className="mt-4 flex items-center gap-2"><Search value={query} onChange={setQuery} label="Search" className="flex-1 [&_input]:bg-page [&_input]:shadow-none" />{side}</div>
        </div>
        {/* Another step starts at the top of its list again. */}
        <div key={stage ?? 'all'} className="relative min-h-0 flex-1 overflow-y-auto px-4 pb-32 max-lg:[@media(max-height:480px)]:overflow-visible lg:px-3 lg:pb-6">
          {parts.map((part) => (
            <section key={part.id} aria-label={part.name} className="mb-3">
              <h2 className={`sticky top-0 z-10 flex items-center gap-2 bg-paper px-3 pt-2.5 pb-1.5 text-[13px] leading-[18px] ${part.id === 'ready' ? 'font-medium' : 'text-mute'}`}>{part.name}{part.id === 'ready' && <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ink px-1 text-[11px] leading-none text-white tabular-nums">{part.jobs.length}</span>}</h2>
              <ul className="space-y-0.5">{part.jobs.map((j) => <Row key={j.id} job={j} active={current?.id === j.id} onClick={() => show(j.id)} />)}</ul>
            </section>
          ))}
          {!parts.length && <p className="py-12 text-center text-[14px] text-mute">{query.trim() ? `No jobs match "${query.trim()}".` : 'No jobs here.'}</p>}
          <div className="lg:px-2">
            {!stage && !query && <Next jobs={jobs} onProfile={() => onSheet('profile')} />}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {!gmail && unread && <button type="button" disabled={Boolean(step)} onClick={() => startJobs(true)} className={`${quiet} !h-9 !text-[13px]`}><Icon path={icons.mail} />Read my job emails</button>}
              {gmail?.active && <button type="button" disabled={Boolean(step)} onClick={() => startJobs()} className={`${quiet} !h-9 !text-[13px]`}><Icon path={icons.refresh} />Check mail</button>}
              {gmail?.active && <button type="button" disabled={Boolean(step)} onClick={() => startJobs(true)} title="Reads up to 24 older job emails" className={`${quiet} !h-9 !text-[13px]`}>Older emails</button>}
              <Aside />
              {over.map(([id, n]) => <button key={id} type="button" aria-pressed={stage === id} onClick={() => set({ show: stage === id ? null : id, job: null }, { replace: true })} className="h-9 px-2 text-[13px] font-medium text-mute underline-offset-4 transition-colors hover:text-ink hover:underline">{stage === id ? 'Show all jobs' : `${n} ${id === 'passed' ? 'not for you' : 'closed'}`}</button>)}
            </div>
          </div>
        </div>
      </div>
    </Pair>
  )
}
