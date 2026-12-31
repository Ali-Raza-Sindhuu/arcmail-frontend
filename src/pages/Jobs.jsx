import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import AdSheet from '../components/jobs/AdSheet.jsx'
import Board from '../components/jobs/Board.jsx'
import Call from '../components/jobs/Call.jsx'
import CvSheet from '../components/jobs/CvSheet.jsx'
import Desk from '../components/jobs/Desk.jsx'
import Insights from '../components/jobs/Insights.jsx'
import JobList from '../components/jobs/JobList.jsx'
import ProfileSheet from '../components/jobs/ProfileSheet.jsx'
import Find from '../components/jobs/find/Find.jsx'
import { Progress, Search, card, primary, quiet } from '../components/app/parts.jsx'
import { Icon, icons } from '../components/ui.jsx'
import { working } from '../lib/steps.js'
import { useApp } from '../lib/store.jsx'

/* Before the first run. It says plainly what will be read and where it goes. */
function Start({ onAd }) {
  const { user: { gmail }, step, startJobs } = useApp()
  const busy = step && step.step !== 'look_read'
  return (
    <main className="relative grid min-h-0 flex-1 place-items-center overflow-y-auto px-4 pb-24">
      <section aria-busy={Boolean(busy)} className={`relative w-full max-w-[560px] border border-line bg-paper ${card}`}>
        <span className={`grid size-9 place-items-center rounded-[11px] bg-well text-soft ${busy ? 'animate-pulse' : ''}`}><Icon path={icons.jobs} className="size-[18px]" /></span>
        <div role="status">
          <h2 className="mt-3.5 text-[18px] leading-6 font-normal tracking-[-0.03em] text-balance">{busy ? working(step, gmail) : 'Find the jobs in your emails'}</h2>
          {busy && <p className="mt-1.5 text-[14px] leading-[21px] text-mute">Takes a few minutes. Keep this page open.</p>}
        </div>
        {busy ? <Progress step={step} label="Job emails read" /> : (
          <>
            {gmail && <p className="mt-2 text-[13px] leading-[19px] text-mute">The text of your job emails goes to OpenAI or Groq, the AI services. ARCMAIL saves only the facts.</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {gmail?.active === false ? <a href="/api/gmail/connect" className={primary}>Connect Gmail again</a> : <button type="button" disabled={Boolean(step)} onClick={() => startJobs(true)} className={primary}>Find my jobs</button>}
              <button type="button" onClick={onAd} className={quiet}><Icon path={icons.copy} />Paste a job ad</button>
            </div>
          </>
        )}
      </section>
    </main>
  )
}

const LOOK = 'arcmail-jobs-look'
/* What the address asks for. A link to one job, or to one stage, means the list. */
function viewOf(params, jobs) {
  const view = params.get('view')
  if (['find', 'board', 'list', 'insights'].includes(view)) return view
  if (params.get('find')) return 'find'
  if (params.get('job') || params.get('show')) return 'list'
  if (!jobs.length) return 'find'
  return localStorage.getItem(LOOK) === 'list' ? 'list' : 'board'
}

export default function Jobs() {
  const { user: { gmail }, jobs } = useApp()
  const [query, setQuery] = useState('')
  const [params, setParams] = useSearchParams()
  // The open sheet: "profile", "cv", "new", or the job an ad belongs to.
  const [sheet, setSheet] = useState(null)
  useEffect(() => { document.title = 'Jobs | ARCMAIL' }, [])
  const view = viewOf(params, jobs)
  const set = (next, options) => setParams((now) => { const all = new URLSearchParams(now); for (const [key, value] of Object.entries(next)) value ? all.set(key, value) : all.delete(key); return all }, options)
  // Another view starts without what was open in the last one.
  const go = (next, more = {}) => {
    if (next === 'board' || next === 'list') localStorage.setItem(LOOK, next)
    set({ view: next, job: null, show: null, find: null, open: null, peek: null, ...more })
  }
  const call = params.get('call')
  const start = useRef()
  start.current = () => set({ call: 'yes' })
  useEffect(() => {
    const press = (e) => {
      if (e.key.toLowerCase() !== 'c' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select, [contenteditable]') || document.querySelector('dialog[open]')) return
      e.preventDefault()
      start.current()
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  }, [])
  // Somebody can save an open job before the agent has read any job email. The way to it stays.
  const unread = gmail?.active !== false && !jobs.some((j) => j.emails.length)
  const looks = (
    <div role="group" aria-label="Show as" className="flex shrink-0 rounded-full bg-ink/[0.07] p-1">
      {[['board', 'Board', icons.board], ['list', 'List', icons.list]].map(([id, name, icon]) => <button key={id} type="button" aria-pressed={view === id} aria-label={name} title={name} onClick={() => go(id)} className={`grid h-8 w-10 place-items-center rounded-full transition-colors ${view === id ? 'bg-paper shadow-[0_1px_2px_rgb(15_15_15/0.12)]' : 'text-mute hover:text-ink'}`}><Icon path={icon} className="size-4" /></button>)}
    </div>
  )
  const mine = view === 'board' || view === 'list'
  const board = view === 'board' && jobs.length > 0
  const tools = board ? <div className="flex items-center gap-2 max-xl:order-last max-xl:w-full"><Search value={query} onChange={setQuery} label="Search" className="w-full max-w-[20rem] max-xl:flex-1 xl:w-52 [&_input]:h-9 [&_input]:bg-page [&_input]:shadow-none" />{looks}</div>
    : view === 'list' && jobs.length > 0 && <div className="max-xl:hidden">{looks}</div>
  return (
    <>
      <Desk view={mine ? 'mine' : view} onView={(id) => go(id === 'mine' ? (localStorage.getItem(LOOK) === 'list' ? 'list' : 'board') : id)} onSheet={setSheet} onCall={() => start.current()} tools={tools}>
        {view === 'find' ? <Find params={params} set={set} onJob={(id) => go('list', { job: String(id) })} />
          : view === 'insights' ? <Insights set={(to) => go(to.view, to)} />
          : !jobs.length ? <Start onAd={() => setSheet('new')} />
          : view === 'board' ? <Board set={(to) => go(to.view, to)} query={query} unread={unread} />
          : <JobList params={params} set={set} onSheet={setSheet} unread={unread} side={<div className="xl:hidden">{looks}</div>} />}
      </Desk>
      {sheet === 'profile' && <ProfileSheet onClose={() => setSheet(null)} />}
      {sheet === 'cv' && <CvSheet onClose={() => setSheet(null)} />}
      {sheet && sheet !== 'profile' && sheet !== 'cv' && <AdSheet job={sheet === 'new' ? null : sheet} onClose={() => setSheet(null)} onRead={(id) => { setSheet(null); go('list', { job: String(id) }) }} />}
      {call && <Call id={Number(call)} onPick={(id) => set({ call: id ? String(id) : 'yes' }, { replace: true })} onClose={() => set({ call: null }, { replace: true })} onFind={(id) => { set({ call: null }, { replace: true }); go('find', { find: String(id), call: null }) }} />}
    </>
  )
}
