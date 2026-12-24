export const levels = ['Urgent', 'Important', 'Normal', 'Low']
/* What an email shows until the agent has read it. */
const unread = { category: null, level: null, total: 0, reasons: [], due: null, todo: null, draft: null }
const dueOrder = ['Within 24 hours', 'Within 3 days', 'Within 7 days']

export const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export const dayOf = (date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

/* "today", "tomorrow 10:00", "Friday 17:00". A deadline at 23:59 means the whole day. */
export function dueWhen(text) {
  const date = new Date(text)
  const days = Math.round((new Date(date).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5)
  const day = days === 0 ? 'today' : days === 1 ? 'tomorrow' : days > 1 && days < 7 ? date.toLocaleDateString('en-GB', { weekday: 'long' }) : dayOf(date)
  const time = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  return time === '23:59' ? day : `${day} ${time}`
}

/* Turns an email from the API into what the pages show. */
export function describe(email) {
  const { reading, ...rest } = email
  const date = new Date(email.received_at)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  const day = dayOf(date)
  const isToday = date.toDateString() === today.toDateString()
  return {
    ...rest,
    ...(reading ?? { ...unread, summary: email.snippet }),
    read: Boolean(reading),
    day: isToday ? 'Today' : day,
    time: isToday
      ? date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
      : date.toDateString() === yesterday.toDateString() ? 'Yesterday' : day,
    dueWhen: reading?.due ? dueWhen(reading.deadline) : null,
    dueRank: dueOrder.indexOf(reading?.due),
  }
}

/* The dashboard tiles link to these views of the inbox. */
export const views = {
  urgent: { title: 'Urgent', match: (e) => !e.done && e.level === 'Urgent' },
  reply: { title: 'Things to do', match: (e) => !e.done && e.needs_action },
  due: { title: 'Due within 7 days', match: (e) => !e.done && e.due },
}

export const countBy = (emails, key) =>
  emails.reduce((counts, e) => ({ ...counts, [e[key]]: (counts[e[key]] ?? 0) + 1 }), {})
