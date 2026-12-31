import { look } from '../data/categories.js'
import { dueWhen, heatOf, timeOf } from './inbox.js'

const HOUR = 36e5
/* How close a date is: 0 is within a day, 1 within three days, 2 within a week. Later, past or none is -1. */
function closeness(date) {
  const left = date ? date - Date.now() : -1
  return left < 0 ? -1 : [24, 72, 168].findIndex((hours) => left <= hours * HOUR)
}

/* Everything the user has to do, from emails and from job applications, in one list.
   A task can stand wherever an email can: it has the same names for its date, its points and its sender. */
export function makeTasks(emails, jobs) {
  const newest = (job) => job.emails.find((e) => e.kind !== 'opening')
  const jobOf = new Map(jobs.filter((j) => newest(j)?.email_id).map((j) => [newest(j).email_id, j]))
  const fromEmails = emails.filter((e) => e.needs_action).map((e) => ({
    key: `email-${e.id}`, kind: 'email', id: e.id, title: e.todo ?? e.summary, sender: e.sender, subject: e.subject, to: `/inbox?email=${e.id}`,
    icon: e.group.icon, look: e.group.look, level: e.level, total: e.total, date: e.date, deadline: e.deadline, done: e.done, doneAt: e.done_at,
    reply: e.reply, answered: e.answered, job: jobOf.get(e.id) ?? null,
  }))
  const known = new Set(fromEmails.map((t) => t.id))
  // An interview that is over is not a task any more. The same email in the inbox already stands for the job.
  const fromJobs = jobs.filter((j) => j.next_step && (j.step_done_at || !j.late) && !known.has(newest(j)?.email_id)).map((j) => {
    const total = 40 + ([40, 25, 10][closeness(j.deadline && new Date(j.deadline))] ?? 0)
    return {
      key: `job-${j.id}`, kind: 'job', id: j.id, title: j.next_step, sender: j.company, subject: j.title, to: `/jobs?job=${j.id}`,
      icon: 'jobs', look, level: total >= 70 ? 'Critical' : 'High', total, date: new Date(j.updated_at), deadline: j.deadline,
      done: Boolean(j.step_done_at), doneAt: j.step_done_at, reply: null, answered: false, job: j,
    }
  })
  // A job the user has saved waits for their application. Once they have applied, it is done.
  const mine = (j) => j.application?.ready || j.application?.toSend
  const toApply = jobs.map((j) => [j, j.history.findLast((h) => h.to === 'applied')]).filter(([j, applied]) => j.status === 'saved' || mine(j) || (applied && !j.open && j.status !== 'passed')).map(([j, applied]) => {
    // One that only waits for a yes is quickly done.
    const total = (mine(j) ? 40 : 20) + ([50, 35, 20][closeness(j.apply_by && new Date(j.apply_by))] ?? 0)
    return {
      key: `apply-${j.id}`, kind: 'apply', id: j.id, title: `${j.application?.ready ? 'Check your application for' : j.application?.toSend ? 'Send your application for' : 'Apply for'} ${j.role ? `${j.role} at` : 'a job at'} ${j.company}.`, sender: j.company, subject: j.title, to: `/jobs?job=${j.id}`,
      icon: 'jobs', look, level: total >= 70 ? 'Critical' : total >= 40 ? 'High' : 'Medium', total, date: new Date(j.history[0]?.at ?? j.updated_at), deadline: j.apply_by,
      done: !j.open, doneAt: applied?.at, reply: null, answered: false, job: j,
    }
  })
  // A company that stays silent. The user asks them, or waits a bit longer.
  const toAsk = jobs.filter((j) => j.follow_up?.now && !j.suggestion).map((j) => ({
    key: `again-${j.id}`, kind: 'again', id: j.id, title: `Ask ${j.company} how it goes on${j.role ? ` with ${j.role}` : ''}.`, sender: j.company, subject: j.title, to: `/jobs?job=${j.id}`,
    icon: 'jobs', look, level: 'Medium', total: 35, date: j.follow_up.dueAt, deadline: null, done: false, doneAt: null, reply: null, answered: false, job: j,
  }))
  return [...fromEmails, ...fromJobs, ...toApply, ...toAsk].map((t) => {
    const due = t.deadline ? new Date(t.deadline) : null
    return { ...t, due, doneAt: t.done ? new Date(t.doneAt ?? Date.now()) : null, dueWhen: due ? dueWhen(due) : null, late: Boolean(due && !t.done && due < new Date()), dueRank: closeness(due) }
  })
}

/* The next step of a job in the list of open tasks. An email the task came from may know another date than the job, so every page asks here. */
export const stepOf = (job, tasks) => tasks.find((t) => t.kind === 'job' && t.id === job.id) ?? tasks.find((t) => t.kind === 'email' && job.emails.some((e) => e.email_id === t.id && e.kind !== 'opening'))
/* The date that counts now: the last day to apply, or the date of the next step. */
export function dateOf(job, tasks) {
  if (job.over || job.warning) return null
  if (job.open) return job.applyLate ? null : job.apply_by
  return stepOf(job, tasks)?.deadline ?? null
}

export const byDate = (a, b) => a.due - b.due
export const sameDay = (a, b) => Boolean(a && b) && a.toDateString() === b.toDateString()
export const wholeDay = (date) => timeOf(date) === '23:59'
export function dayAfter(date, days) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

const rank = { now: 0, soon: 1 }
/* What burns comes first, then the closest date, then the most points. */
export function byUrgency(a, b) {
  const now = Date.now()
  return (rank[heatOf(a, now)] ?? 2) - (rank[heatOf(b, now)] ?? 2) || (a.due ?? 8e15) - (b.due ?? 8e15) || b.total - a.total
}

/* --- calendars --- */

const two = (n) => String(n).padStart(2, '0')
const dayStamp = (d) => `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}`
const stamp = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '')
// A task without a time fills the whole day. The others take half an hour.
const span = (due) => (wholeDay(due) ? [dayStamp(due), dayStamp(dayAfter(due, 1))] : [stamp(due), stamp(new Date(+due + HOUR / 2))])
const about = (t) => (t.kind === 'email' ? `From an email: ${t.sender}, "${t.subject}"` : `${t.subject}, ${t.sender}`)

/* Opens Google Calendar with everything filled in. The user still has to save it there. */
export const calendarLink = (t) => `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: t.title.replace(/\.$/, ''), dates: span(t.due).join('/'), details: about(t) })}`

const plain = (text) => text.replace(/[\\,;]/g, '\\$&').replace(/\n/g, '\\n')
// The calendar format allows 75 signs in a line.
const fold = (line) => line.match(/.{1,70}/gu).join('\r\n ')

/* A file that Apple, Outlook and Google Calendar can open. It reminds an hour before. */
export function calendarFile(tasks) {
  const events = tasks.flatMap((t) => {
    const [from, to] = span(t.due)
    const kind = wholeDay(t.due) ? ';VALUE=DATE:' : ':'
    return ['BEGIN:VEVENT', `UID:${t.key}@arcmail`, `DTSTAMP:${stamp(new Date())}`, `DTSTART${kind}${from}`, `DTEND${kind}${to}`, `SUMMARY:${plain(t.title.replace(/\.$/, ''))}`, `DESCRIPTION:${plain(about(t))}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:ARCMAIL', 'TRIGGER:-PT1H', 'END:VALARM', 'END:VEVENT']
  })
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ARCMAIL//Tasks//EN', ...events, 'END:VCALENDAR'].map(fold).join('\r\n')
}

export function saveFile(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  Object.assign(document.createElement('a'), { href: url, download: name }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
