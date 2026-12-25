import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Exam from '../components/activity/Exam.jsx'
import Models from '../components/activity/Models.jsx'
import RunList from '../components/activity/RunList.jsx'
import RunPicture from '../components/activity/RunPicture.jsx'
import Sureness from '../components/activity/Sureness.jsx'
import Unsure from '../components/activity/Unsure.jsx'
import { Page, quiet } from '../components/app/parts.jsx'
import { describeRun, isUnsure } from '../lib/activity.js'
import { api } from '../lib/api.js'
import { count, sum } from '../lib/inbox.js'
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

  const week = runs.filter((r) => Date.now() - new Date(r.started_at) < 7 * 864e5 && !r.trouble)
  const questions = sum(week.map((r) => r.questions))
  const unsure = emails.filter(isUnsure).length
  const lead = problem || (!log ? 'One moment, I look it up.' : !runs.length ? 'Nothing yet. After my first run you see here what I did, why, and how sure I was.'
    : `I worked ${week.length === 1 ? 'once' : `${week.length} times`} this week and asked my models ${count(questions, 'question')}. ${unsure ? `${count(unsure, 'category', 'categories')} ${unsure === 1 ? 'needs' : 'need'} your eye.` : 'You can look at every step here.'}`)

  return (
    <Page name="Activity" lead={lead} action={problem && <button type="button" onClick={load} className={quiet}>Try again</button>}>
      {log && (
        <>
          <div className="grid gap-4 xl:grid-cols-[22rem_minmax(0,1fr)]">
            <RunList runs={runs} lostJobs={log.lost_jobs} current={current} onPick={(run) => setParams({ run }, { replace: true })} />
            {current && <RunPicture key={current.id} run={current} detail={details[current.id]} busy={busy} onRetry={{ inbox: () => startAgent(), jobs: () => startJobs() }[current.kind]} />}
          </div>
          <div className="mt-4 grid gap-4 xl:grid-cols-2">
            {emails.some((e) => e.read) && <><Unsure /><Sureness /></>}
            {log.exam && <Exam exam={log.exam} />}
            <Models models={log.models} runs={runs} provider={log.provider} className={log.exam ? '' : 'xl:col-span-2'} />
          </div>
        </>
      )}
    </Page>
  )
}
