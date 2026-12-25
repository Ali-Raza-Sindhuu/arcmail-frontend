/* The four levels of priority, the most important first. Only the first two have a color. */
export const levels = [
  { id: 'Critical', name: 'Critical', note: 'Something is lost if you wait', tag: 'bg-red-tint text-red', color: '#bd3020' },
  { id: 'High', name: 'High', note: 'Somebody is waiting for you', tag: 'bg-amber-tint text-amber', color: '#d97a1c' },
  { id: 'Medium', name: 'Medium', note: 'Good to know, no hurry', tag: 'bg-well text-soft', color: '#adadad' },
  { id: 'Low', name: 'Low', note: 'Nothing happens if you skip it', tag: 'bg-page text-mute', color: '#dcdcdc' },
]
export const levelById = Object.fromEntries(levels.map((l) => [l.id, l]))

/* What an email shows until the agent has read it. */
const unread = { level: null, total: 0, reasons: [], due: null, deadline: null, todo: null, warning: null, needs_action: false, needs_reply: false, rules: [] }

export const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
export const sum = (list) => list.reduce((all, n) => all + n, 0)

/* "a, b and c" */
export const listed = (words) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`)

const midnight = (date) => new Date(date).setHours(0, 0, 0, 0)
export const daysUntil = (date) => Math.round((midnight(date) - midnight(new Date())) / 864e5)
export const dayOf = (date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
export const timeOf = (date) => date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

/* "today", "tomorrow 10:00", "Friday 17:00", "yesterday". A deadline at 23:59 means the whole day. */
export function dueWhen(text) {
  const date = new Date(text)
  const days = daysUntil(date)
  const day = { [-1]: 'yesterday', 0: 'today', 1: 'tomorrow' }[days] ?? (days > 1 && days < 7 ? date.toLocaleDateString('en-GB', { weekday: 'long' }) : dayOf(date))
  return timeOf(date) === '23:59' ? day : `${day} ${timeOf(date)}`
}

const HOUR = 36e5
export const DAY = 24 * HOUR
/* The time that is left, as short as it goes: "40 min left", "5 h left", "Tomorrow", "3 days left", "12 Jan", "2 h late". */
export function leftOf(text, now = Date.now()) {
  const date = new Date(text)
  const far = Math.abs(date - now)
  const days = Math.max(1, Math.abs(daysUntil(date)))
  const size = far < HOUR ? `${Math.max(1, Math.round(far / 60_000))} min` : far < DAY ? `${Math.round(far / HOUR)} h` : count(days, 'day')
  if (date < now) return `${size} late`
  return far < DAY ? `${size} left` : days === 1 ? 'Tomorrow' : days < 14 ? `${size} left` : dayOf(date)
}
/* How close a date is: 'over' and 'hot' are filled red, 'now' is red, 'soon' is orange. Everything later has no color. */
export function closeOf(text, now = Date.now()) {
  const left = new Date(text) - now
  return left < 0 ? 'over' : left < 3 * HOUR ? 'hot' : left < DAY ? 'now' : daysUntil(new Date(text)) <= 3 ? 'soon' : null
}
/* The one signal of the dashboard, for an email or a task: 'now' is red, 'soon' is orange, null can wait. A date counts only if there is something to do. */
export function heatOf(item, now = Date.now()) {
  if (item.done) return null
  if (item.level === 'Critical' || item.warning) return 'now'
  const close = item.deadline && item.needs_action !== false ? closeOf(item.deadline, now) : null
  return close === 'soon' ? 'soon' : close ? 'now' : item.level === 'High' ? 'soon' : null
}

/* "today 09:12", "yesterday 18:40", "21 Dec 11:05" */
export const when = (text) => dueWhen(text)

/* "14 seconds", "2 min" */
export const lasted = (ms) => (ms < 90_000 ? count(Math.max(1, Math.round(ms / 1000)), 'second') : `${Math.round(ms / 60_000)} min`)

/* Turns an email from the API into what the pages show. `shelf` holds the user's categories. */
export function describe(email, shelf) {
  const { reading, ...rest } = email
  const date = new Date(email.received_at)
  const days = -daysUntil(date)
  const day = days <= 0 ? 'Today' : days === 1 ? 'Yesterday' : date.toLocaleDateString('en-GB', { weekday: days < 7 ? 'long' : 'short', day: 'numeric', month: 'short' })
  const deadline = reading?.deadline && new Date(reading.deadline)
  return {
    ...rest,
    ...(reading ?? { ...unread, summary: email.snippet }),
    read: Boolean(reading),
    group: shelf.byId[reading?.category_id] ?? null,
    aiGroup: shelf.byId[reading?.ai_category_id] ?? null,
    otherGroup: shelf.byId[reading?.other_category_id] ?? null,
    date,
    day,
    time: days <= 0 ? timeOf(date) : days === 1 ? 'Yesterday' : dayOf(date),
    dueWhen: deadline ? dueWhen(deadline) : null,
    // The deadline has passed and the email is still open.
    late: Boolean(deadline && !email.done && deadline < new Date()),
    // How close it is: 0 is within a day.
    dueRank: ['Within 24 hours', 'Within 3 days', 'Within 7 days'].indexOf(reading?.due),
  }
}

/* The questions that most pages ask. */
export const isTask = (e) => !e.done && e.needs_action
export const isDue = (e) => !e.done && Boolean(e.due)
export const waitsForReply = (e) => !e.done && e.needs_reply
export const byPoints = (a, b) => b.total - a.total || b.date - a.date
export const byDeadline = (a, b) => new Date(a.deadline) - new Date(b.deadline)
