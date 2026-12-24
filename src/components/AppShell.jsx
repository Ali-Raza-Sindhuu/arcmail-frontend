import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { api, runAgent } from '../lib/api.js'
import { count, describe, views } from '../lib/inbox.js'
import { describeJob } from '../lib/jobs.js'
import { primary } from './app.jsx'
import { Avatar, Icon, LogoTile, icons } from './ui.jsx'

const pages = [
  { to: '/dashboard', name: 'Dashboard', icon: icons.home },
  { to: '/inbox', name: 'Inbox', icon: icons.inbox },
  { to: '/jobs', name: 'Jobs', icon: icons.jobs },
]
const EVERY = 5 * 60_000
const AFTER_ERROR = 30 * 60_000

/* The frame around every signed-in page. It holds the emails and jobs, so changes carry between pages. */
export default function AppShell() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [mail, setMail] = useState([])
  const [work, setWork] = useState([])
  const [problem, setProblem] = useState('')
  // Good news to show for a while, such as new emails.
  const [notice, setNotice] = useState(null)
  // What the agent is doing now, or null when it is not working.
  const [step, setStep] = useState(null)
  const [auto, setAutoState] = useState(false)
  // When the last automatic check ended, and if it worked.
  const [checked, setChecked] = useState(null)
  const running = useRef(false)
  const emails = useMemo(() => mail.map(describe), [mail])
  const jobs = useMemo(() => work.map(describeJob), [work])

  const fail = useCallback((error) => {
    if (error.status === 401) navigate('/signin', { replace: true })
    else setProblem(error.message)
  }, [navigate])

  const refresh = useCallback(async () => {
    const [me, list, applications] = await Promise.all([api('/auth/me'), api('/emails'), api('/jobs')])
    setMail(list)
    setWork(applications)
    setUser(me)
    return { list, applications }
  }, [])

  const load = useCallback(async () => {
    setProblem('')
    try {
      await refresh()
    } catch (error) {
      fail(error)
    }
  }, [fail, refresh])
  useEffect(() => { load() }, [load])

  // Short news leaves by itself. News with a link stays until it is closed.
  useEffect(() => {
    if (!notice || notice.to) return
    const timer = setTimeout(() => setNotice(null), 8000)
    return () => clearTimeout(timer)
  }, [notice])

  const autoKey = user && `arcmail-auto-${user.id}`
  useEffect(() => { if (autoKey) setAutoState(localStorage.getItem(autoKey) === 'on') }, [autoKey])
  const setAuto = (on) => {
    localStorage.setItem(autoKey, on ? 'on' : 'off')
    setAutoState(on)
    setChecked(null)
  }

  // Show the change at once, then keep what the server saved, or undo it if saving failed.
  const save = async (put, before, next, request) => {
    setProblem('')
    put(next)
    try {
      put(await request())
    } catch (error) {
      put(before)
      fail(error)
    }
  }
  const change = (id, patch) => {
    const before = mail.find((e) => e.id === id)
    const { category, ...rest } = patch
    const next = { ...before, ...rest, reading: category ? { ...before.reading, category } : before.reading }
    return save((e) => setMail((all) => all.map((x) => (x.id === id ? e : x))), before, next, () => api(`/emails/${id}`, { method: 'PATCH', body: patch }))
  }
  const moveJob = (id, status) => {
    const before = work.find((j) => j.id === id)
    return save((j) => setWork((all) => all.map((x) => (x.id === id ? j : x))), before, { ...before, status }, () => api(`/jobs/${id}`, { method: 'PATCH', body: { status } }))
  }
  const removeJob = async (id) => {
    setProblem('')
    try {
      await api(`/jobs/${id}`, { method: 'DELETE' })
      setWork((all) => all.filter((j) => j.id !== id))
    } catch (error) {
      fail(error)
    }
  }

  /* Every run goes through here: only one at a time, and the pages always show what was saved.
     A quiet run stays out of sight until there is something to read. */
  const agent = async (task, { quietly = false } = {}) => {
    if (running.current) return true
    running.current = true
    if (!quietly) {
      setProblem('')
      setNotice(null)
      setStep({ step: 'start' })
    }
    const onStep = (now) => { if (!quietly || now.total || now.seconds) setStep(now) }
    let error = null
    await task(onStep).catch((e) => { error = e })
    // Finished batches are saved even if a later one failed.
    const now = await refresh().catch((e) => { error ??= e })
    running.current = false
    setStep(null)
    if (error && (error.status === 401 || !quietly)) fail(error)
    return error ? Boolean(error.busy) : now
  }

  const report = (now, quietly) => {
    if (!now.list) return
    const known = new Set(mail.filter((e) => e.reading).map((e) => e.id))
    // The first reading has its own report on the dashboard.
    if (!known.size) return
    const fresh = now.list.filter((e) => e.reading && !known.has(e.id))
    const needed = fresh.filter((e) => e.reading.needs_action).length
    const news = now.applications.filter((j) => j.updated_at !== work.find((w) => w.id === j.id)?.updated_at).length
    const parts = [
      fresh.length && `${count(fresh.length, 'new email')}, ${needed ? `${needed} ${needed === 1 ? 'needs' : 'need'} you` : 'nothing to do'}`,
      work.length && news && `${count(news, 'job')} updated`,
    ].filter(Boolean)
    if (parts.length) setNotice({ text: `${parts.join('. ')}.`, to: fresh.length ? (needed ? '/inbox?view=reply' : '/inbox') : '/jobs' })
    else if (!quietly) setNotice({ text: 'No new emails.' })
  }

  const startAgent = async (again = false) => {
    const now = await agent((onStep) => runAgent('/agent/run', { again }, onStep))
    if (!again) report(now)
  }

  const startJobs = async (older = false) => {
    let total = 0
    const now = await agent((onStep) => runAgent('/jobs/run', { older }, (s) => { total = s.total ?? total; onStep(s) }))
    if (!now.applications) return
    const added = now.applications.length - work.length
    setNotice({ text: added > 0 ? `${count(added, 'job')} added.` : total ? 'I read the emails, but found no new jobs.' : older ? 'There are no older job emails left.' : 'No new job emails.' })
  }

  /* New mail: the same two agents, asking only for what is new. Without new emails the AI is not used. */
  const lookForNew = useRef()
  lookForNew.current = async () => {
    const now = await agent(async (onStep) => {
      await runAgent('/agent/run', {}, onStep)
      if (work.length) await runAgent('/jobs/run', {}, onStep)
    }, { quietly: true })
    if (now.list) report(now, true)
    setChecked({ at: new Date(), ok: Boolean(now) })
    return Boolean(now)
  }
  const gmailOpen = Boolean(user?.gmail?.active)
  useEffect(() => {
    if (!auto || !gmailOpen) return
    let timer
    let stopped = false
    const tick = async () => {
      const ok = await lookForNew.current()
      if (!stopped) timer = setTimeout(tick, ok ? EVERY : AFTER_ERROR)
    }
    tick()
    return () => { stopped = true; clearTimeout(timer) }
  }, [auto, gmailOpen])

  const disconnect = async () => {
    setProblem('')
    setNotice(null)
    try {
      const { revoked } = await api('/gmail/disconnect', { method: 'POST' })
      setAuto(false)
      await refresh()
      if (!revoked) setProblem('Your emails and jobs are deleted here, but Google did not confirm. Remove ARCMAIL at myaccount.google.com/connections.')
    } catch (error) {
      fail(error)
    }
  }

  const signOut = async () => {
    try {
      await api('/auth/signout', { method: 'POST' })
      navigate('/signin', { replace: true })
    } catch (error) {
      fail(error)
    }
  }

  if (!user) {
    return (
      <main className="grid min-h-svh place-items-center px-5 text-center text-[14px] text-mute">
        {problem ? (
          <div role="alert"><p>{problem}</p><button type="button" onClick={load} className={`mt-3 ${primary}`}>Try again</button></div>
        ) : <p role="status">Loading your emails</p>}
      </main>
    )
  }

  const badge = {
    '/inbox': [emails.filter(views.reply.match).length, 'things to do'],
    '/jobs': [jobs.filter((j) => j.next_step && !j.late).length, 'jobs need you'],
  }

  return (
    <div className="flex h-svh flex-col lg:grid lg:grid-cols-[224px_minmax(0,1fr)]">
      <aside className="flex shrink-0 items-center bg-page max-lg:justify-between max-lg:border-b max-lg:border-line max-lg:px-2 lg:h-svh lg:flex-col lg:items-stretch lg:p-3">
        <Link to="/" aria-label="ARCMAIL home" className="flex h-14 items-center gap-2.5 px-2 text-[17px] font-semibold tracking-[-0.03em]">
          <LogoTile className="size-7 rounded-[8px]" /><span className="max-sm:hidden">ARCMAIL</span>
        </Link>
        <nav aria-label="Main" className="flex gap-1 max-lg:ml-auto lg:mt-1 lg:flex-1 lg:flex-col">
          {pages.map((p) => (
            <NavLink key={p.to} to={p.to} className={({ isActive }) => `flex h-10 items-center gap-2.5 rounded-[12px] px-3 text-[14px] transition-colors max-sm:px-2.5 ${isActive ? 'bg-paper font-medium shadow-[0_1px_2px_rgb(15_15_15/0.08)]' : 'text-soft hover:bg-well hover:text-ink'}`}>
              <Icon path={p.icon} className="size-[18px] max-sm:hidden" />{p.name}
              {badge[p.to]?.[0] > 0 && <span className="ml-auto rounded-[7px] bg-ink px-1.5 text-[12px] leading-5 font-medium text-white tabular-nums max-lg:hidden" title={badge[p.to].join(' ')}>{badge[p.to][0]}</span>}
            </NavLink>
          ))}
        </nav>
        <button type="button" onClick={signOut} aria-label="Sign out" className="ml-1 grid size-10 place-items-center text-mute lg:hidden"><Icon path={icons.out} /></button>
        <div className="hidden items-center gap-2.5 rounded-[14px] bg-paper p-2.5 lg:flex">
          <Avatar name={user.name} className="size-8 rounded-full text-[13px]" />
          <span className="min-w-0 text-[13px] leading-[17px]"><span className="block truncate font-medium">{user.name}</span><span className="block truncate text-[12px] text-mute" title={user.email}>{user.email}</span></span>
          <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="ml-auto grid size-8 shrink-0 place-items-center rounded-full text-mute transition-colors hover:bg-page hover:text-ink"><Icon path={icons.out} /></button>
        </div>
      </aside>
      <Outlet context={{ user, emails, jobs, change, moveJob, removeJob, step, startAgent, startJobs, disconnect, auto, setAuto, checked }} />
      {(problem || notice) && (
        <div role={problem ? 'alert' : 'status'} className={`fixed bottom-5 left-1/2 z-30 flex w-max max-w-[calc(100vw-32px)] -translate-x-1/2 items-center gap-4 rounded-[18px] px-5 py-3 text-[14px] shadow-float ${problem ? 'bg-red-tint text-red' : 'bg-ink text-white'}`}>
          {problem || notice.text}
          {!problem && notice.to && <Link to={notice.to} onClick={() => setNotice(null)} className="font-semibold underline underline-offset-4">Show</Link>}
          <button type="button" onClick={() => { setProblem(''); setNotice(null) }} className="font-semibold">Close</button>
        </div>
      )}
    </div>
  )
}
