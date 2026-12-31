import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearToasts, notify } from '../components/Toaster.jsx'
import { api, runAgent } from './api.js'
import { makeShelf } from './categories.js'
import { count, describe, listed } from './inbox.js'
import { describeFind } from './finds.js'
import { describeJob, nameOf, stageById } from './jobs.js'
import { newsOf, tell } from './notices.js'
import { describeReply } from './replies.js'
import { dateOf, makeTasks } from './tasks.js'

const App = createContext(null)
export const useApp = () => useContext(App)

export const EVERY = 5 * 60_000
const AFTER_ERROR = 30 * 60_000
const empty = { user: null, emails: [], categories: [], jobs: [], profile: null, replies: [], agent: { briefing: null, runs: [] } }
const dayName = (text) => (text ? new Date(text).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : 'later')
const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone

/* Everything the signed-in pages share: the data, the running agent, and every change. */
export function AppProvider({ children }) {
  const navigate = useNavigate()
  // What the server said last. The pages get a described copy of it.
  const [data, setData] = useState(empty)
  // Why the first loading failed. Everything after that is said in a toast.
  const [problem, setProblem] = useState('')
  // What the agent is doing now, or null when it is not working.
  const [step, setStep] = useState(null)
  const [auto, setAutoState] = useState(false)
  // What happens to replies right now, by email: { 12: 'write' }.
  const [writing, setWriting] = useState({})
  // What happens to applications right now, by job: { 3: 'cv' }.
  const [making, setMaking] = useState({})
  // The open jobs from the boards, or null before somebody has looked at them.
  const [found, setFound] = useState(null)
  // What was on each board while the agent goes through them: [{ company, all, yes, ask }].
  const [looked, setLooked] = useState([])
  // What the assistant writes right now: { "3 letter": true }.
  const [composing, setComposing] = useState({})
  // The agent reads the main CV in Google Drive.
  const [readingCv, setReadingCv] = useState(false)
  // When the last automatic check ended, and if it worked.
  const [checked, setChecked] = useState(null)
  // The run that is going on: { quietly, ended }.
  const running = useRef(null)
  // The emails and jobs from before the news toast that is still open.
  const seen = useRef(null)
  // The settings as the user sees them, as the server has them, and how many changes are on their way.
  const wishes = useRef({ open: 0, line: Promise.resolve() })
  const { user } = data
  if (user && !wishes.current.open) wishes.current.now = wishes.current.safe = user.preferences

  const put = useCallback((part) => setData((now) => ({ ...now, ...part })), [])
  const refresh = useCallback(async () => {
    const [me, emails, categories, jobs, profile, replies, agent] = await Promise.all(['/auth/me', '/emails', '/categories', '/jobs', '/profile', '/replies', '/agent'].map((path) => api(path)))
    const fresh = { user: me, emails, categories, jobs, profile, replies, agent }
    setData(fresh)
    return fresh
  }, [])

  /* Something is saved, and other lists may have changed with it. If they cannot be read now, the change is still saved. */
  const readAgain = (...names) => Promise.all(names.map((name) => api(`/${name}`).then((list) => put({ [name]: list }), () => {})))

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
  const saidWithUndo = (title, message, undo) => notify({ variant: 'success', title, message, action: { label: 'Undo', onClick: undo } })

  // Show the change at once, then keep what the server saved, or take it back if saving failed.
  const save = async (list, before, next, patch) => {
    const swap = (item) => setData((now) => ({ ...now, [list]: now[list].map((x) => (x.id === before.id ? item : x)) }))
    swap(next)
    try {
      const saved = await api(`/${list}/${before.id}`, { method: 'PATCH', body: patch })
      swap(saved)
      // An email in the inbox and the same one behind a job are one task. The server changed both.
      const twins = data.jobs.some((j) => j.emails.some((e) => e.email_id && before.id === (list === 'jobs' ? j.id : e.email_id)))
      const other = list === 'jobs' ? 'emails' : 'jobs'
      if (twins && !patch.category_id && !patch.status && patch.notes === undefined) await readAgain(other)
      return saved
    } catch (error) {
      swap(before)
      fail(error, { title: 'Your change was not saved' })
    }
  }

  const shelf = useMemo(() => makeShelf(data.categories), [data.categories])
  const emails = useMemo(() => {
    const replyTo = new Map(data.replies.map((r) => [r.email_id, r]))
    return data.emails.map((e) => {
      const email = describe(e, shelf)
      email.reply = replyTo.has(e.id) ? describeReply(replyTo.get(e.id), email, data.user?.gmail) : null
      email.draft = email.reply?.status === 'waiting'
      return email
    })
  }, [data.emails, data.replies, data.user, shelf])
  const replies = useMemo(() => data.replies.map((r) => emails.find((e) => e.id === r.email_id)?.reply ?? describeReply(r, null, data.user?.gmail)), [data.replies, data.user, emails])
  const [jobs, tasks] = useMemo(() => {
    const jobs = data.jobs.map(describeJob)
    const tasks = makeTasks(emails, jobs)
    const open = tasks.filter((t) => !t.done)
    return [jobs.map((j) => ({ ...j, due: dateOf(j, open) })), tasks]
  }, [data.jobs, emails])

  /* `patch` is { done }, { deadline } or { category_id }. */
  const change = async (id, patch) => {
    const before = data.emails.find((e) => e.id === id)
    if (!before) return
    const { done, category_id, deadline } = patch
    const reading = category_id ? { category_id, by_user: true } : deadline !== undefined ? { deadline, deadline_by_user: true } : {}
    const next = { ...before, done: done ?? before.done, reading: before.reading && { ...before.reading, ...reading } }
    const saved = await save('emails', before, next, patch)
    if (!saved) return
    const kept = category_id && category_id === before.reading.category_id
    if (kept) return notify({ variant: 'success', title: `It stays in ${shelf.byId[category_id].path}`, message: 'I will remember this for similar emails.' })
    const [title, message, old] = category_id ? [`Moved to ${shelf.byId[category_id].path}`, 'I will remember this for similar emails.', { category_id: before.reading.category_id }]
      : deadline !== undefined ? [deadline ? 'New date saved' : 'Date removed', before.reading.todo ?? before.subject, { deadline: before.reading.deadline }]
        : [saved.done ? 'Marked as done' : 'Back in your list', before.subject, { done: before.done }]
    saidWithUndo(title, message, () => save('emails', saved, before, old))
  }
  /* Ticks off a whole pile, or brings it back. One message for all of them, and one undo. */
  const changeAll = async (ids, done) => {
    const before = data.emails.filter((e) => ids.includes(e.id) && e.done !== done)
    const saved = (await Promise.all(before.map((e) => save('emails', e, { ...e, done }, { done })))).filter(Boolean)
    if (!saved.length) return
    const undo = () => Promise.all(saved.map((e) => save('emails', e, { ...e, done: !done }, { done: !done })))
    saidWithUndo(done ? `${count(saved.length, 'email')} done` : `${count(saved.length, 'email')} back in your list`, before.length > 1 ? listed([...new Set(before.map((e) => e.sender))].slice(0, 3)) : before[0].subject, undo)
  }
  /* The same for a task, which may also be the next step of a job, or a job to apply for. */
  const changeTask = async (task, patch) => {
    if (task.kind === 'email') return change(task.id, patch)
    if (task.kind === 'again') return patch.done ? askedAgain(task.id) : patch.deadline && remindLater(task.id, (new Date(patch.deadline) - Date.now()) / 864e5)
    if (task.kind === 'apply') return 'done' in patch ? moveJob(task.id, patch.done ? 'applied' : 'saved') : setApplyBy(task.id, patch.deadline)
    const before = data.jobs.find((j) => j.id === task.id)
    const body = 'done' in patch ? { step_done: patch.done } : patch
    const saved = await save('jobs', before, { ...before, ...('done' in patch ? { step_done_at: patch.done ? new Date().toISOString() : null } : patch) }, body)
    if (!saved) return
    const title = !('done' in patch) ? (patch.deadline ? 'New date saved' : 'Date removed') : patch.done ? 'Marked as done' : 'Back in your list'
    saidWithUndo(title, task.title, () => save('jobs', saved, before, 'done' in patch ? { step_done: !patch.done } : { deadline: before.deadline }))
  }
  const moveJob = async (id, status) => {
    const before = data.jobs.find((j) => j.id === id)
    const saved = await save('jobs', before, { ...before, status }, { status })
    if (!saved) return
    if (found) setFound((now) => ({ ...now, posts: now.posts.map((p) => (p.job_id === id ? { ...p, hidden: status === 'passed' } : p)) }))
    const [title, message] = { saved: ['Saved', 'It is in your tasks now, so you do not forget to apply.'], applied: ['Good luck', 'When they write to you, I ask if it should move on.'], passed: ['Taken off your list', nameOf(before)] }[status] ?? [`Moved to ${stageById[status].name}`, nameOf(before)]
    saidWithUndo(title, message, () => save('jobs', saved, before, { status: before.status }))
  }
  const setApplyBy = async (id, apply_by) => {
    const before = data.jobs.find((j) => j.id === id)
    const saved = await save('jobs', before, { ...before, apply_by }, { apply_by })
    if (saved) saidWithUndo(apply_by ? 'New date saved' : 'Date removed', nameOf(before), () => save('jobs', saved, before, { apply_by: before.apply_by }))
  }
  /* An email says that a job has moved on. The user says yes, or that it stays. */
  const answerNews = async (id, yes) => {
    const before = data.jobs.find((j) => j.id === id)
    const { to } = before.suggestion
    const saved = await save('jobs', before, { ...before, suggestion: null, ...(yes ? { status: to } : {}) }, yes ? { status: to } : { stay: true })
    if (saved && yes) saidWithUndo(`Moved to ${stageById[to].name}`, nameOf(before), () => save('jobs', saved, before, { status: before.status }))
    else if (saved) notify({ title: `Stays in ${stageById[saved.status].name}`, message: nameOf(before) })
  }
  /* The user has asked the company again. */
  const askedAgain = async (id) => {
    const before = data.jobs.find((j) => j.id === id)
    const saved = await save('jobs', before, before, { followed: true })
    if (saved) saidWithUndo('Noted', `I remind you again ${dayName(saved.follow_up?.due)} if they stay silent.`, () => save('jobs', saved, before, { followed: false }))
  }
  const remindLater = async (id, days) => {
    const before = data.jobs.find((j) => j.id === id)
    const saved = await save('jobs', before, before, { follow_at: new Date(Date.now() + days * 864e5).toISOString() })
    if (saved) saidWithUndo('I remind you later', `${nameOf(before)}, ${dayName(saved.follow_up?.due)}`, () => save('jobs', saved, before, { follow_at: null }))
  }
  // Notes are saved while the user types, so this says nothing.
  const noteJob = async (id, notes) => {
    const before = data.jobs.find((j) => j.id === id)
    return before && save('jobs', before, { ...before, notes }, { notes })
  }
  const removeJob = async (id) => {
    const job = data.jobs.find((j) => j.id === id)
    try {
      await api(`/jobs/${id}`, { method: 'DELETE' })
      setData((now) => ({ ...now, jobs: now.jobs.filter((j) => j.id !== id) }))
      setFound((now) => now && { ...now, posts: now.posts.map((p) => (p.job_id === id ? { ...p, job_id: null, hidden: false } : p)) })
      notify({ variant: 'success', title: 'Removed from your list', message: nameOf(job) })
    } catch (error) {
      fail(error, { title: 'The job was not removed' })
    }
  }

  const during = async (email, doing, task) => {
    const mark = (what) => { if (email) setWriting((now) => ({ ...now, [email.id]: what })) }
    mark(doing)
    await task()
    mark(null)
  }
  const putReply = (reply) => setData((now) => ({ ...now, replies: now.replies.some((r) => r.id === reply.id) ? now.replies.map((r) => (r.id === reply.id ? reply : r)) : [reply, ...now.replies] }))
  const replyTrouble = async (error, title) => {
    fail(error, { title })
    // Somebody was faster, maybe in another window. Show what is true now.
    if (error.status === 409 || error.status === 404) put({ replies: await api('/replies').catch(() => data.replies) })
  }

  /* The AI writes a reply, or another version of it. */
  const writeReply = (email, { text, ...how }) => during(email, 'write', async () => {
    try {
      const body = { timezone, ...how }
      putReply(email.reply
        ? await api(`/replies/${email.reply.id}/rewrite`, { method: 'POST', body: { ...body, text } })
        : await api('/replies', { method: 'POST', body: { ...body, email_id: email.id } }))
    } catch (error) {
      await replyTrouble(error, 'I could not write it')
    }
  })
  const saveReply = async (id, text) => {
    try {
      putReply(await api(`/replies/${id}`, { method: 'PATCH', body: { text } }))
    } catch (error) {
      await replyTrouble(error, 'Your text was not saved')
    }
  }
  /* `what` is "approve", "reject" or "reopen". Only an approval can lead to an email. */
  const decide = (reply, what, text) => during(reply.email, what, async () => {
    const { email } = reply
    const byHand = what === 'approve' && !reply.canSend && reply.fromGmail
    // Copied first, because a browser allows it only right after the click.
    const copied = byHand && await navigator.clipboard.writeText(text).then(() => true, () => false)
    try {
      const saved = await api(`/replies/${reply.id}/decision`, { method: 'POST', body: { do: what, text } })
      putReply(saved)
      if (what === 'approve' && !byHand) await readAgain('emails')
      if (what === 'reject') notify({ title: 'Thrown away', message: `The reply to ${reply.to_name}`, action: { label: 'Undo', onClick: () => decide({ ...reply, status: 'rejected' }, 'reopen') } })
      else if (saved.status === 'sent') notify({ variant: 'success', title: `Sent to ${reply.to_name}`, message: 'From your Gmail. The task is done.' })
      // The reason stands beside the reply. This is for people who have already gone to another page.
      else if (saved.error) notify({ variant: 'error', title: 'Your reply needs a look', message: `Something went wrong with the one to ${reply.to_name}.`, action: email && show(`/inbox?email=${email.id}`) })
      else if (byHand) notify({ variant: 'success', title: copied ? 'Approved and copied' : 'Approved', message: `${copied ? 'Paste it' : 'Copy it'} in Gmail and send it.`, action: email?.url && { label: 'Open Gmail', onClick: () => open(email.url, '_blank', 'noopener') } })
      else if (what === 'approve') notify({ variant: 'success', title: 'Approved', message: 'This is a sample, so nothing was sent.' })
    } catch (error) {
      await replyTrouble(error, what === 'approve' ? 'It was not approved' : 'That did not work')
    }
  })
  const stopSending = async () => {
    try {
      put({ user: await api('/gmail', { method: 'PATCH', body: { can_send: false } }) })
      notify({ variant: 'success', title: 'I no longer send', message: 'You copy your replies and send them yourself. To take the permission back at Google as well, disconnect Gmail and connect it again.' })
    } catch (error) {
      fail(error, { title: 'That did not work' })
    }
  }

  /* --- applications --- */

  const mark = (id, doing) => setMaking(({ [id]: _, ...rest }) => (doing ? { ...rest, [id]: doing } : rest))
  const putJob = (job) => setData((now) => ({ ...now, jobs: now.jobs.map((j) => (j.id === job.id ? job : j)) }))
  const deskOpen = () => Boolean(new URLSearchParams(location.search).get('apply'))
  const toDesk = (job, label = 'Look') => ({ label, onClick: () => navigate(`/jobs?job=${job.id}&apply=${job.id}`) })

  /* The agent makes the CV and writes the email. Nothing is sent. */
  const prepareApplication = async (id) => {
    if (step) return
    const now = await agent((onStep) => runAgent(`/jobs/${id}/application`, {}, onStep), { first: { step: 'jobs_apply', job: id, doing: 'cv' } })
    const job = now.jobs?.find((j) => j.id === id)
    // Who watches the desk sees it there.
    if (job?.application && !deskOpen()) notify({ variant: 'success', title: 'Your application is ready', message: nameOf(job), action: toDesk(job) })
  }
  /* One question about an application. Answers with the job as it is now, or nothing if it did not work. */
  const workOn = async (id, doing, path, options, title) => {
    if (doing) mark(id, doing)
    try {
      const job = await api(`/jobs/${id}/application${path}`, options)
      putJob(job)
      return job
    } catch (error) {
      fail(error, { title })
      // Somebody was faster, maybe in another window. Show what is true now.
      if (error.status === 409 || error.status === 404) await api('/jobs').then((jobs) => put({ jobs }), () => {})
    } finally {
      if (doing) mark(id, null)
    }
  }
  /* What the user types: { to_address, subject, text }. */
  const saveApplication = (id, patch) => workOn(id, null, '', { method: 'PATCH', body: patch }, 'Your change was not saved')
  /* `part` is "email" or "cv". */
  const changeApplication = (id, { part, ...how }) => workOn(id, part === 'cv' ? 'cv' : 'write', '/change', { method: 'POST', body: { part, timezone, ...how } }, 'I could not change it')
  /* `what` is "approve", "reject", "reopen", or "sent" for people who have sent it by hand. Only "approve" can lead to an email. */
  const decideApplication = async (id, what, text) => {
    const job = await workOn(id, what, '/decision', { method: 'POST', body: { do: what, text } }, what === 'approve' ? 'It was not sent' : 'That did not work')
    if (!job) return
    // The email that told about the job is done, too.
    if (what === 'approve' || what === 'sent') await readAgain('emails')
    if (deskOpen()) return job
    if (what === 'reject') notify({ title: 'Thrown away', message: `The application for ${nameOf(job)}`, action: { label: 'Undo', onClick: () => decideApplication(id, 'reopen') } })
    else if (job.application.status === 'sent') notify({ variant: 'success', title: 'Your application is on its way', message: nameOf(job) })
    else if (job.application.error) notify({ variant: 'error', title: 'Your application needs a look', message: nameOf(job), action: toDesk(job) })
    return job
  }
  const setApplyTo = async (id, apply_to) => {
    const before = data.jobs.find((j) => j.id === id)
    return save('jobs', before, { ...before, apply_to }, { apply_to })
  }

  /* --- open jobs from the boards --- */

  const finds = useMemo(() => found && { ...found, posts: found.posts.map(describeFind) }, [found])
  const loadFinds = useCallback(async () => {
    try {
      const all = await api('/finds')
      setFound(all)
      return all
    } catch (error) {
      fail(error, { title: 'I could not get the open jobs' })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  /* Reads the companies' boards. Quietly means: by itself, because the last time was long ago. */
  const lookForJobs = async (quietly = false) => {
    setLooked([])
    const had = new Set(found?.posts.map((p) => p.id))
    const done = await agent((onStep) => runAgent('/finds/look', { auto: quietly }, (s) => {
      if (s.company) setLooked((all) => [...all, s])
      onStep(s)
    }), { quietly, first: { step: 'look_read' } })
    const now = await loadFinds()
    setLooked([])
    if (!now || !done.jobs || quietly) return
    const open = now.posts.filter((p) => p.reach.verdict === 'yes')
    const fresh = open.filter((p) => !had.has(p.id)).length
    notify(had.size && !fresh ? { title: 'Nothing new', message: `${count(open.length, 'job')} you can apply for.` } : { variant: 'success', title: had.size ? `${count(fresh, 'new job')} for you` : `${count(open.length, 'job')} you can apply for`, message: `From ${count(now.boards.length, 'company', 'companies')}, each with its proof.` })
  }
  /* Puts an open job on the user's own list. `status` is "saved", "applied" or "passed". */
  const keepFind = async (find, status = 'saved') => {
    const mark = (job_id, hidden) => setFound((now) => now && { ...now, posts: now.posts.map((p) => (p.id === find.id ? { ...p, job_id, hidden } : p)) })
    const before = [find.job_id, find.hidden]
    mark(find.job_id ?? -1, status === 'passed')
    try {
      const job = await api(`/finds/${find.id}/keep`, { method: 'POST', body: { status } })
      mark(job.id, status === 'passed')
      setData((now) => ({ ...now, jobs: now.jobs.some((j) => j.id === job.id) ? now.jobs.map((j) => (j.id === job.id ? job : j)) : [job, ...now.jobs] }))
      const undo = async () => {
        await api(`/jobs/${job.id}`, { method: 'DELETE' }).catch(() => {})
        mark(null, false)
        setData((now) => ({ ...now, jobs: now.jobs.filter((j) => j.id !== job.id) }))
      }
      const title = { saved: 'Saved', applied: 'Good luck', passed: 'Hidden' }[status]
      if (before[0] === null) saidWithUndo(title, `${find.title}, ${find.company}`, undo)
      else notify({ variant: 'success', title, message: `${find.title}, ${find.company}` })
      return job
    } catch (error) {
      mark(...before)
      fail(error, { title: 'That did not work' })
    }
  }
  /* A link to a company's board, or to one job on it. Answers with what was behind it. */
  const addBoard = async (link) => {
    try {
      const { boards, ...answer } = await api('/finds/boards', { method: 'POST', body: { link } })
      setData((now) => ({ ...now, user: { ...now.user, preferences: { ...now.user.preferences, boards } } }))
      await loadFinds()
      if (!answer.post) notify({ variant: 'success', title: `${answer.company} is on your list`, message: answer.counts.yes ? `${count(answer.counts.yes, 'job')} you can apply for, of ${answer.counts.all}.` : `None of its ${count(answer.counts.all, 'job')} is open to you now.` })
      return answer
    } catch (error) {
      fail(error, { title: 'I could not read this link' })
    }
  }
  const removeBoard = async (board) => {
    try {
      await api(`/finds/boards/${board.id}`, { method: 'DELETE' })
      setData((now) => ({ ...now, user: { ...now.user, preferences: { ...now.user.preferences, boards: now.user.preferences.boards.filter((b) => !board.url.endsWith(`/${b.split(':')[1]}`)) } } }))
      await loadFinds()
    } catch (error) {
      fail(error, { title: 'It was not removed' })
    }
  }

  /* --- the assistant --- */

  /* Compares the whole ad with the profile. */
  const readPost = (id) => agent((onStep) => runAgent(`/jobs/${id}/read`, {}, (s) => { if (s.step !== 'job') onStep(s) }), { first: { step: 'jobs_ad' } })
  /* `kind` is "letter", "note", "follow", "talk" or "cv". `how` is { tone, wish, text }. */
  const compose = async (id, kind, how = {}) => {
    const key = `${id} ${kind}`
    if (composing[key]) return
    setComposing((now) => ({ ...now, [key]: true }))
    try {
      const job = await api(`/jobs/${id}/papers/${kind}`, { method: 'POST', body: { timezone, tone: user.preferences.tone, ...how } })
      putJob(job)
      return job
    } catch (error) {
      fail(error, { title: 'I could not write it' })
    } finally {
      setComposing(({ [key]: _, ...rest }) => rest)
    }
  }
  const savePaper = async (id, kind, text) => {
    try {
      putJob(await api(`/jobs/${id}/papers/${kind}`, { method: 'PATCH', body: { text } }))
    } catch (error) {
      fail(error, { title: 'Your text was not saved' })
    }
  }

  /* Reads the main CV in Google Drive. It fills an empty job profile, too. */
  const readCv = async () => {
    setReadingCv(true)
    try {
      const drive = await api('/drive/read', { method: 'POST' })
      const [me, profile, jobs] = await Promise.all(['/auth/me', '/profile', '/jobs'].map((path) => api(path)))
      put({ user: me, profile, jobs })
      const { skills, work, projects } = drive.cv
      notify({ variant: 'success', title: 'I know your CV now', message: listed([count(skills.length, 'skill'), work.length && count(work.length, 'job'), projects.length && count(projects.length, 'project')].filter(Boolean)) })
      if (profile && jobs.some((j) => j.needs.length && (!j.needs[0].fit || j.outdated))) matchJobs()
    } catch (error) {
      fail(error, { title: 'I could not read your CV' })
      reload()
    }
    setReadingCv(false)
  }
  const dropCv = async () => {
    try {
      await api('/drive', { method: 'DELETE' })
      setData((now) => ({ ...now, user: { ...now.user, drive: null } }))
      notify({ variant: 'success', title: 'I have forgotten your CV', message: 'The files in your Drive stay. To end the access at Google as well, remove ARCMAIL at myaccount.google.com/connections. This ends Gmail here, too.', stay: true })
      return true
    } catch (error) {
      fail(error, { title: 'That did not work' })
    }
  }

  /* A rule or a setting has changed emails. */
  const loadEmails = () => readAgain('emails')

  /* Changed settings show at once and are saved one after the other. Says if it worked. */
  const saveSettings = async (patch) => {
    const all = wishes.current
    const preferences = all.now = { ...all.now, ...patch }
    const see = (preferences) => setData((now) => ({ ...now, user: { ...now.user, preferences } }))
    see(preferences)
    all.open += 1
    // Only what has changed, so this window does not undo what another one has saved.
    const task = all.line.then(() => api('/account', { method: 'PATCH', body: { preferences: patch } }))
    all.line = task.catch(() => {})
    let saved = null
    try {
      saved = await task
      all.safe = saved.preferences
      // They may give every email another priority.
      if (patch.counts) await loadEmails()
    } catch (error) {
      fail(error, { title: 'Your change was not saved' })
    }
    all.open -= 1
    if (!all.open) see(all.safe)
    return Boolean(saved)
  }
  const saveName = async (name) => {
    try {
      const { name: saved } = await api('/account', { method: 'PATCH', body: { name } })
      setData((now) => ({ ...now, user: { ...now.user, name: saved } }))
      return true
    } catch (error) {
      fail(error, { title: 'Your name was not saved' })
    }
  }
  const reload = () => api('/auth/me').then((user) => put({ user }), () => {})
  /* Answers with what went wrong, or leaves. `proof` is { password } or { email }. */
  const deleteAccount = async (proof) => {
    try {
      await api('/account/delete', { method: 'POST', body: proof })
      localStorage.removeItem(autoKey)
      navigate('/', { replace: true })
      notify({ variant: 'success', title: 'Your account is deleted', message: 'Nothing of it is left in ARCMAIL.' })
    } catch (error) {
      return error.message
    }
  }

  /* Changes to the categories, one after the other. Each step answers with the whole new list.
     Returns what went wrong, or nothing. */
  const saveCategories = async (steps, said) => {
    let categories = data.categories
    try {
      for (const step of steps) categories = await step()
      // A category that comes first or can wait also changes the priority of its emails.
      const emails = await api('/emails').catch(() => null)
      put(emails ? { categories, emails } : { categories })
      notify({ variant: 'success', ...said })
    } catch (error) {
      if (error.status === 401) return fail(error)
      // The steps before the problem are saved.
      put({ categories })
      return error.message
    }
  }

  /* Every run goes through here: only one at a time, and the pages always show what was saved.
     A quiet run stays out of sight until there is something to read. What the user wants meanwhile comes right after it. */
  const agent = async (task, { quietly = false, first = { step: 'start' } } = {}) => {
    const before = running.current
    if (before && (quietly || !before.quietly)) return true
    const run = { quietly }
    run.ended = new Promise((resolve) => { run.end = resolve })
    running.current = run
    if (!quietly) {
      clearToasts()
      setStep(first)
    }
    const applied = new Set()
    const seeStep = (now) => {
      if (now.step !== 'jobs_apply') return
      applied.add(now.job)
      mark(now.job, now.doing)
    }
    seeStep(first)
    await before?.ended
    const onStep = (now) => {
      seeStep(now)
      if (!quietly || now.total || now.seconds) setStep(now)
    }
    let error = null
    await task(onStep).catch((e) => { error = e })
    // Finished batches are saved even if a later one failed.
    const now = await refresh().catch((e) => { error ??= e })
    applied.forEach((id) => mark(id, null))
    const last = running.current === run
    if (last) running.current = null
    setStep(last ? null : { step: 'start' })
    run.end()
    if (error && (error.status === 401 || !quietly)) fail(error, error.busy ? { variant: 'warning', title: 'I am already working', message: 'Please wait until I am done, then try again.' } : { title: 'I could not finish', stay: true })
    return error ? Boolean(error.busy) : now
  }

  const report = (now, quietly) => {
    if (!now.emails) return
    const old = seen.current ?? data
    const known = new Set(old.emails.filter((e) => e.reading).map((e) => e.id))
    // The first reading has its own report on the overview.
    if (!known.size) return
    const fresh = now.emails.filter((e) => e.reading && !known.has(e.id))
    const needed = fresh.filter((e) => !e.done && e.reading.needs_action).length
    const updated = old.jobs.length && now.jobs.filter((j) => j.updated_at !== old.jobs.find((w) => w.id === j.id)?.updated_at).length
    const prepared = now.jobs.filter((j) => j.application?.status === 'waiting' && !old.jobs.find((w) => w.id === j.id)?.application).length
    const ready = `${count(prepared, 'application')} ready for your yes`
    const jobNews = `${count(updated, 'job')} updated`
    const shelves = now.categories.filter((c) => c.made_by === 'agent' && !c.rest && !old.categories.some((o) => o.id === c.id)).map((c) => c.name)
    const more = [prepared && `${ready}.`, updated && `${jobNews}.`, shelves.length && `I made ${shelves.length === 1 ? 'a new category' : 'new categories'} for some of them: ${listed(shelves)}.`].filter(Boolean).join(' ')
    // News can come while nobody is looking, so one toast stays and adds it up until it is closed.
    const news = (toast) => {
      seen.current = old
      notify({ id: 'news', stay: true, onClose: () => { seen.current = null }, ...toast })
    }
    if (fresh.length) {
      const needs = needed ? `${needed} ${needed === 1 ? 'needs' : 'need'} you.` : 'Nothing to do.'
      news({ title: count(fresh.length, 'new email'), message: more ? `${needs} ${more}` : needs, action: show(needed ? '/tasks' : '/inbox') })
    } else if (updated || prepared) news({ title: prepared ? ready : jobNews, action: show('/jobs') })
    else if (!quietly) notify({ title: 'No new emails' })
  }

  /* `again` reads all emails from the start. `shelves` makes new categories for them first. */
  const startAgent = async (again = false, shelves = false) => {
    const all = again || shelves || !data.emails.some((e) => e.reading)
    const now = await agent((onStep) => runAgent('/agent/run', { again, new_categories: shelves }, onStep))
    if (!all || !now.emails) return report(now)
    const read = now.emails.filter((e) => e.reading)
    const todo = read.filter((e) => !e.done && e.reading.needs_action).length
    const made = now.agent.runs.find((r) => r.kind === 'inbox')?.result.categories ?? 0
    if (shelves) return notify(made ? { variant: 'success', title: `I made ${count(made, 'category', 'categories')}`, message: `Your ${count(read.length, 'email')} are sorted again.` } : { title: 'Your categories stay', message: 'I found none that fit your emails better.' })
    notify({ variant: 'success', title: `I have read ${count(read.length, 'email')}`, message: `${made ? `I made ${count(made, 'category', 'categories')} for them. ` : ''}${todo ? `${count(todo, 'thing')} to do.` : 'You have nothing to do.'}` })
  }

  const startJobs = async (older = false) => {
    let total = 0
    const now = await agent((onStep) => runAgent('/jobs/run', { older }, (s) => {
      if (s.step === 'jobs_read') total = s.total
      // Every batch is looked through first. The line that shows how far it is stays meanwhile.
      if (s.step !== 'jobs_guard' || !total) onStep(s)
    }))
    if (!now.jobs) return
    const had = new Set(data.jobs.map((j) => j.id))
    const added = now.jobs.filter((j) => !had.has(j.id))
    const waited = new Set(data.jobs.filter((j) => j.application).map((j) => j.id))
    const ready = now.jobs.filter((j) => j.application?.status === 'waiting' && !waited.has(j.id))
    // What waits for the user comes first.
    if (ready.length) return notify({ variant: 'success', title: `${count(ready.length, 'application')} ready for your yes`, message: listed(ready.slice(0, 3).map(nameOf)), stay: true, action: toDesk(ready[0]) })
    const open = added.filter((j) => j.status === 'found').length
    if (added.length) notify({ variant: 'success', title: `${count(added.length, 'job')} added`, message: listed([added.length - open && count(added.length - open, 'application'), open && `${count(open, 'job')} you could apply for`].filter(Boolean)) })
    else if (!now.jobs.length) notify({ title: 'I found no jobs', message: total ? `I read ${count(total, 'email')}. None is about a job.` : 'There are no job emails to read.' })
    else if (total) notify({ title: 'No new jobs', message: 'I read the emails. The jobs you have are up to date.' })
    else notify({ title: older ? 'No older job emails left' : 'No new job emails' })
  }

  /* Compares all jobs with the profile. What was compared already is not compared twice. */
  const matchJobs = () => agent((onStep) => runAgent('/jobs/match', {}, onStep))
  /* A job ad the user has copied, for a job on the list or as a new one. Answers with the number of the job. */
  const readAd = async (text, job_id) => {
    let id = null
    const now = await agent((onStep) => runAgent('/jobs/ad', { text, job_id }, (s) => { if (s.step === 'job') id = s.id; else onStep(s) }))
    const job = now.jobs?.find((j) => j.id === id)
    if (job) notify({ variant: 'success', title: 'I have read the ad', message: `${nameOf(job)}. They ask for ${count(job.needs.length, 'thing')}.` })
    return id
  }
  const saveProfile = async (body) => {
    try {
      const profile = await api('/profile', { method: 'PUT', body })
      put({ profile })
      await readAgain('jobs')
      notify({ variant: 'success', title: 'Your profile is saved' })
      if (data.jobs.some((j) => j.needs.length)) matchJobs()
      return true
    } catch (error) {
      fail(error, { title: 'Your profile was not saved' })
    }
  }
  /* The user knows something the profile does not say. */
  const addSkill = async (skill) => {
    try {
      const profile = await api('/profile/skills', { method: 'POST', body: { skill } })
      put({ profile })
      await readAgain('jobs')
      notify({ variant: 'success', title: `${skill} is in your profile now`, message: 'I have counted it for all your jobs.' })
    } catch (error) {
      fail(error, { title: 'It was not added' })
    }
  }
  const removeProfile = async () => {
    try {
      await api('/profile', { method: 'DELETE' })
      put({ profile: null })
      await readAgain('jobs')
      notify({ variant: 'success', title: 'Your profile is deleted', message: 'The comparisons with your jobs are gone, too.' })
      return true
    } catch (error) {
      fail(error, { title: 'It was not deleted' })
    }
  }

  const autoKey = user && `arcmail-auto-${user.id}`
  useEffect(() => { if (autoKey) setAutoState(localStorage.getItem(autoKey) === 'on') }, [autoKey])
  const setAuto = (on) => {
    localStorage.setItem(autoKey, on ? 'on' : 'off')
    setAutoState(on)
    setChecked(null)
  }

  /* New mail: the same two agents, asking only for what is new. Without new emails the AI is not used. */
  const lookForNew = useRef()
  lookForNew.current = async () => {
    const now = await agent(async (onStep) => {
      await runAgent('/agent/run', { auto: true }, onStep)
      if (data.jobs.length) await runAgent('/jobs/run', { auto: true }, onStep)
    }, { quietly: true })
    if (now.emails) {
      report(now, true)
      // Somebody who looks at the page has seen the toast.
      const news = !document.hasFocus() && newsOf(data, now, now.user.preferences.notify)
      if (news) tell({ ...news, onClick: () => navigate(news.to) })
    }
    setChecked({ at: Date.now(), ok: Boolean(now) })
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
      if (revoked) notify({ variant: 'success', title: 'Gmail is disconnected', message: 'Your emails and the jobs from them are deleted here. You see the sample emails again.' })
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

  const value = {
    user, emails, jobs, replies, shelf, briefing: data.agent.briefing, runs: data.agent.runs, problem, load, refresh,
    tasks: tasks.filter((t) => !t.done), doneTasks: tasks.filter((t) => t.done), change, changeAll, changeTask, loadEmails, saveCategories, saveSettings, saveName, reload, deleteAccount, moveJob, removeJob, noteJob,
    profile: data.profile, saveProfile, addSkill, removeProfile, matchJobs, readAd,
    writing, writeReply, saveReply, decide, stopSending,
    making, prepareApplication, saveApplication, changeApplication, decideApplication, setApplyTo, readingCv, readCv, dropCv,
    finds, looked, loadFinds, lookForJobs, keepFind, addBoard, removeBoard, readPost, composing, compose, savePaper, answerNews, askedAgain, remindLater,
    step, startAgent, startJobs, auto: auto && gmailOpen, setAuto, checked, disconnect, signOut,
  }
  return <App.Provider value={value}>{children}</App.Provider>
}
