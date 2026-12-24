import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { categoryById } from '../data/categories.js'
import { api, runAgent } from '../lib/api.js'
import { count, describe, views } from '../lib/inbox.js'
import { describeJob, stageById } from '../lib/jobs.js'
import { clearToasts, notify } from './Toaster.jsx'
import { primary } from './app.jsx'
import { Avatar, Icon, LogoTile, icons } from './ui.jsx'

const pages = [
  { to: '/dashboard', name: 'Dashboard', icon: icons.home },
  { to: '/inbox', name: 'Inbox', icon: icons.inbox },
  { to: '/jobs', name: 'Jobs', icon: icons.jobs },
]
const EVERY = 5 * 60_000
const AFTER_ERROR = 30 * 60_000
const nameOf = (job) => (job.role ? `${job.role}, ${job.company}` : job.company)

/* The frame around every signed-in page. It holds the emails and jobs, so changes carry between pages. */
export default function AppShell() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [mail, setMail] = useState([])
  const [work, setWork] = useState([])
  // Why the first loading failed. Everything after that is said in a toast.
  const [problem, setProblem] = useState('')
  // What the agent is doing now, or null when it is not working.
  const [step, setStep] = useState(null)
  const [auto, setAutoState] = useState(false)
  // When the last automatic check ended, and if it worked.
  const [checked, setChecked] = useState(null)
  const running = useRef(false)
  // The emails and jobs from before the news toast that is still open.
  const seen = useRef(null)
  const emails = useMemo(() => mail.map(describe), [mail])
  const jobs = useMemo(() => work.map(describeJob), [work])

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
      if (error.status === 401) navigate('/signin', { replace: true })
      else setProblem(error.message)
    }
  }, [navigate, refresh])
  useEffect(() => { load() }, [load])
  // Messages about these pages leave together with them.
  useEffect(() => clearToasts, [])

  const fail = (error, toast) => {
    if (error.status === 401) navigate('/signin', { replace: true })
    else notify({ variant: 'error', message: error.message, ...toast })
  }
  const show = (to) => ({ label: 'Show', onClick: () => navigate(to) })

  const autoKey = user && `arcmail-auto-${user.id}`
  useEffect(() => { if (autoKey) setAutoState(localStorage.getItem(autoKey) === 'on') }, [autoKey])
  const setAuto = (on) => {
    localStorage.setItem(autoKey, on ? 'on' : 'off')
    setAutoState(on)
    setChecked(null)
  }

  // Show the change at once, then keep what the server saved, or take it back if saving failed.
  const save = async (path, setAll, before, next, patch) => {
    const put = (item) => setAll((all) => all.map((x) => (x.id === before.id ? item : x)))
    put(next)
    try {
      const saved = await api(`${path}/${before.id}`, { method: 'PATCH', body: patch })
      put(saved)
      return saved
    } catch (error) {
      put(before)
      fail(error, { title: 'Your change was not saved' })
    }
  }
  const saidWithUndo = (title, message, undo) => notify({ variant: 'success', title, message, action: { label: 'Undo', onClick: undo } })
  const change = async (id, patch) => {
    const before = mail.find((e) => e.id === id)
    const { category, ...rest } = patch
    const next = { ...before, ...rest, reading: category ? { ...before.reading, category } : before.reading }
    const saved = await save('/emails', setMail, before, next, patch)
    if (!saved) return
    const title = category ? `Moved to ${categoryById[category].name}` : saved.done ? 'Marked as done' : 'Back in your list'
    const old = category ? { category: before.reading.category } : { done: before.done }
    saidWithUndo(title, before.subject, () => save('/emails', setMail, saved, before, old))
  }
  const moveJob = async (id, status) => {
    const before = work.find((j) => j.id === id)
    const saved = await save('/jobs', setWork, before, { ...before, status }, { status })
    if (saved) saidWithUndo(`Moved to ${stageById[status].name}`, nameOf(before), () => save('/jobs', setWork, saved, before, { status: before.status }))
  }
  const removeJob = async (id) => {
    const job = work.find((j) => j.id === id)
    try {
      await api(`/jobs/${id}`, { method: 'DELETE' })
      setWork((all) => all.filter((j) => j.id !== id))
      notify({ variant: 'success', title: 'Removed from your list', message: nameOf(job) })
    } catch (error) {
      fail(error, { title: 'The job was not removed' })
    }
  }

  /* Every run goes through here: only one at a time, and the pages always show what was saved.
     A quiet run stays out of sight until there is something to read. */
  const agent = async (task, { quietly = false } = {}) => {
    if (running.current) return true
    running.current = true
    if (!quietly) {
      clearToasts()
      setStep({ step: 'start' })
    }
    const onStep = (now) => { if (!quietly || now.total || now.seconds) setStep(now) }
    let error = null
    await task(onStep).catch((e) => { error = e })
    // Finished batches are saved even if a later one failed.
    const now = await refresh().catch((e) => { error ??= e })
    running.current = false
    setStep(null)
    if (error && (error.status === 401 || !quietly)) fail(error, error.busy ? { variant: 'warning', title: 'I am already working', message: 'Please wait until I am done, then try again.' } : { title: 'I could not finish', stay: true })
    return error ? Boolean(error.busy) : now
  }

  const report = (now, quietly) => {
    if (!now.list) return
    const old = seen.current ?? { mail, work }
    const known = new Set(old.mail.filter((e) => e.reading).map((e) => e.id))
    // The first reading has its own report on the dashboard.
    if (!known.size) return
    const fresh = now.list.filter((e) => e.reading && !known.has(e.id))
    const needed = fresh.filter((e) => !e.done && e.reading.needs_action).length
    const updated = old.work.length && now.applications.filter((j) => j.updated_at !== old.work.find((w) => w.id === j.id)?.updated_at).length
    const jobNews = `${count(updated, 'job')} updated`
    // News can come while nobody is looking, so one toast stays and adds it up until it is closed.
    const news = (toast) => {
      seen.current = old
      notify({ id: 'news', stay: true, onClose: () => { seen.current = null }, ...toast })
    }
    if (fresh.length) {
      const needs = needed ? `${needed} ${needed === 1 ? 'needs' : 'need'} you.` : 'Nothing to do.'
      news({ title: count(fresh.length, 'new email'), message: updated ? `${needs} ${jobNews}.` : needs, action: show(needed ? '/inbox?view=reply' : '/inbox') })
    } else if (updated) news({ title: jobNews, action: show('/jobs') })
    else if (!quietly) notify({ title: 'No new emails' })
  }

  const startAgent = async (again = false) => {
    const all = again || !mail.some((e) => e.reading)
    const now = await agent((onStep) => runAgent('/agent/run', { again }, onStep))
    if (!all || !now.list) return report(now)
    const read = now.list.filter((e) => e.reading)
    const todo = read.filter((e) => !e.done && e.reading.needs_action).length
    notify({ variant: 'success', title: `I have read ${count(read.length, 'email')}`, message: todo ? `${count(todo, 'thing')} to do.` : 'You have nothing to do.' })
  }

  const startJobs = async (older = false) => {
    let total = 0
    const now = await agent((onStep) => runAgent('/jobs/run', { older }, (s) => { total = s.total ?? total; onStep(s) }))
    if (!now.applications) return
    const added = now.applications.length - work.length
    if (added > 0) notify({ variant: 'success', title: `${count(added, 'job')} added` })
    else if (!now.applications.length) notify({ title: 'I found no jobs', message: total ? `I read ${count(total, 'email')}. None is about a job you applied for.` : 'There are no job emails to read.' })
    else if (total) notify({ title: 'No new jobs', message: 'I read the emails. The jobs you have are up to date.' })
    else notify({ title: older ? 'No older job emails left' : 'No new job emails' })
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
    clearToasts()
    try {
      const { revoked } = await api('/gmail/disconnect', { method: 'POST' })
      setAuto(false)
      await refresh()
      if (revoked) notify({ variant: 'success', title: 'Gmail is disconnected', message: 'Your emails and jobs are deleted here. You see the sample emails again.' })
      else notify({ variant: 'warning', title: 'Google did not confirm', message: 'Your emails and jobs are deleted here, but please remove ARCMAIL at myaccount.google.com/connections.', stay: true })
    } catch (error) {
      fail(error, { title: 'That did not work' })
    }
  }

  const signOut = async () => {
    try {
      await api('/auth/signout', { method: 'POST' })
      navigate('/signin', { replace: true })
    } catch (error) {
      fail(error, { title: 'You are not signed out' })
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
    </div>
  )
}
