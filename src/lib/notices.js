/* Messages of the browser itself, for people who look at something else while ARCMAIL is open. */
import { count } from './inbox.js'

/* "granted", "denied", "default" (nobody was asked yet), or "missing" if this browser has no such messages. */
export const permission = () => ('Notification' in window ? Notification.permission : 'missing')
export const askPermission = () => (permission() === 'missing' ? Promise.resolve('missing') : Notification.requestPermission())

/* Says if it worked. Browsers on phones have the messages, but keep them for installed apps. */
export function tell({ title, body, onClick }) {
  if (permission() !== 'granted') return false
  try {
    const note = new Notification(title, { body, icon: '/favicon.svg', tag: 'arcmail' })
    note.onclick = () => { window.focus(); note.close(); onClick?.() }
    return true
  } catch {
    return false
  }
}

/* What a check has found that is worth a message: { title, body, to }, or null. `wishes` says what the user wants to hear about.
   A rule with "Tell me right away" always counts. One check gives one message at most. */
export function newsOf(before, now, wishes) {
  const known = new Set(before.emails.filter((e) => e.reading).map((e) => e.id))
  const old = new Map(before.jobs.map((j) => [j.id, j.updated_at]))
  const loud = now.emails.filter((e) => e.reading && !known.has(e.id)).filter((e) => e.reading.rules.some((mark) => mark.did.notify) || (wishes.includes('critical') && e.reading.level === 'Critical' && !e.done))
  const replies = wishes.includes('replies') ? now.replies.filter((r) => r.status === 'waiting' && !before.replies.some((b) => b.id === r.id)) : []
  const jobs = wishes.includes('jobs') ? now.jobs.filter((j) => j.updated_at !== old.get(j.id)) : []

  const applications = wishes.includes('jobs') ? now.jobs.filter((j) => j.application?.status === 'waiting' && !before.jobs.find((b) => b.id === j.id)?.application) : []

  const about = (e) => e.reading.todo ?? e.reading.summary
  const rest = [
    applications.length && `${count(applications.length, 'application')} ready for your yes`,
    replies.length === 1 ? `A reply to ${replies[0].to_name} waits for your OK` : replies.length && `${replies.length} replies wait for your OK`,
    jobs.length && `${count(jobs.length, 'job')} updated`,
  ].filter(Boolean)
  if (loud.length === 1) return { title: loud[0].sender, body: [about(loud[0]), ...rest].join('\n'), to: `/inbox?email=${loud[0].id}` }
  if (loud.length) return { title: `${loud.length} emails you should see`, body: [...loud.slice(0, 3).map((e) => `${e.sender}: ${about(e)}`), ...rest].join('\n'), to: '/inbox?status=now' }
  return rest.length ? { title: rest[0], body: rest[1] ?? '', to: replies.length === 1 ? `/inbox?email=${replies[0].email_id}` : replies.length ? '/inbox?status=reply' : '/jobs' } : null
}
