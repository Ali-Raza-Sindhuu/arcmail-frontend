import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Exam from '../components/activity/Exam.jsx'
import Models from '../components/activity/Models.jsx'
import RunList from '../components/activity/RunList.jsx'
import RunPicture from '../components/activity/RunPicture.jsx'
import Sureness from '../components/activity/Sureness.jsx'
import Unsure from '../components/activity/Unsure.jsx'
import Choice from '../components/Choice.jsx'
import Loader from '../components/app/Loader.jsx'
import { Window, card, cells, heading, quiet } from '../components/app/parts.jsx'
import { Levels, PerDay } from '../components/overview/charts.jsx'
import Tabs from '../components/settings/Tabs.jsx'
import { describeRun, isUnsure } from '../lib/activity.js'
import { api } from '../lib/api.js'
import { count } from '../lib/inbox.js'
import { useApp } from '../lib/store.jsx'

// While the agent works, its picture grows with it.
const LIVE = 2000

/* What the agent did, why, how sure it was, and by which models. Everything here comes from the record of its runs. */
export default function Activity() {
  const { emails, replies, runs: news, step, startAgent, startJobs } = useApp()
  const [params, setParams] = useSearchParams()
  const [log, setLog] = useState(null)
  const [details, setDetails] = useState({})
  const [problem, setProblem] = useState('')
  const alive = useRef(true)
  useEffect(() => { document.title = 'Activity | ARCMAIL' }, [])
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  const load = useCallback(async () => {
    try {
      const fresh = await api('/activity')
      if (alive.current) { setLog(fresh); setProblem('') }
    } catch (error) {
      if (alive.current) setProblem(error.message)
    }
  }, [])
  const busy = Boolean(step)
  useEffect(() => {
    load()
    if (!busy) return
    const timer = setInterval(load, LIVE)
    return () => clearInterval(timer)
  }, [load, busy, news])

  const runs = (log?.runs ?? []).map((r) => describeRun(r, replies))
  const asked = Number(params.get('run'))
  const current = runs.find((r) => r.id === asked) ?? runs.find((r) => r.questions || r.trouble || r.state === 'working') ?? runs[0]
  // A run that still works, or has just ended, is asked for again.
  const stamp = current && `${current.id} ${current.state} ${current.questions}`
  const id = current?.id
  useEffect(() => {
    if (!id) return
    api(`/activity/${id}`).then((detail) => { if (alive.current) setDetails((now) => ({ ...now, [id]: detail })) }, () => {})
  }, [id, stamp])

  const view = params.get('show') === 'numbers' ? 'numbers' : 'runs'
  const read = emails.filter((e) => e.read)
  const open = read.filter((e) => !e.done)

  return (
    <Window name="Settings" note={problem} views={<Tabs at="activity" />} action={problem ? <button type="button" onClick={load} className={quiet}>Try again</button> : log && <Choice label="Show" ground="bg-ink/[0.07]" className="!text-[13px] [&_button]:!h-8 [&_button]:!px-3.5" options={[['runs', 'History'], ['numbers', 'Numbers']]} value={view} onPick={(id) => setParams(id === 'runs' ? {} : { show: id }, { replace: true })} />}>
      {!log && !problem && <Loader className="min-h-80" />}
      {log && (view === 'runs' ? (
        <div className={cells}>
          {emails.some(isUnsure) && <Unsure />}
          <div className={`${cells} @4xl:grid-cols-[22rem_minmax(0,1fr)]`}>
            <RunList runs={runs} lostJobs={log.lost_jobs} current={current} onPick={(run) => setParams({ run }, { replace: true })} />
            {current && <RunPicture key={current.id} run={current} detail={details[current.id]} busy={busy} onRetry={{ inbox: () => startAgent(), jobs: () => startJobs() }[current.kind]} />}
          </div>
        </div>
      ) : (
        <div className={`${cells} @4xl:grid-cols-2`}>
          {read.length > 0 && (
            <>
              <section className={`flex flex-col bg-paper ${card}`}><h2 className={`mb-3 ${heading}`}>{count(open.length, 'open email')}</h2><Levels emails={open} /></section>
              <section className={`flex flex-col bg-paper ${card}`}><h2 className={`mb-3 ${heading}`}>Emails per day</h2><PerDay emails={emails} /></section>
              <Sureness />
            </>
          )}
          {log.exam && <Exam exam={log.exam} />}
          <Models models={log.models} runs={runs} provider={log.provider} className={read.length && log.exam ? '@4xl:col-span-2' : ''} />
        </div>
      ))}
    </Window>
  )
}
