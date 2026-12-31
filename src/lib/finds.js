import { count, dayOf, daysUntil, timeOf } from './inbox.js'

/* Open jobs from the companies' own boards. The server has read them and says who can apply from Pakistan, see reach.py. */

export const verdicts = {
  yes: { title: 'You can apply from Pakistan', short: 'Open to you' },
  ask: { title: 'Ask before you apply', short: 'Not clear' },
  no: { title: 'Not from Pakistan', short: 'Not open' },
}
export const reasons = {
  home: 'The place is in Pakistan', world: 'Open to the whole world', named: 'The ad names Pakistan', region: 'Open to a region that Pakistan belongs to', remote: 'Remote, but it does not say from where',
  mixed: 'The ad says two different things', title: 'Remote, but the title names a place', silent: 'It does not say from where', elsewhere: 'The place is somewhere else', limited: 'Only for people in other places',
  status: 'Needs a citizenship or a clearance', hours: 'The time zone does not fit',
}
export const boardNames = { greenhouse: 'Greenhouse', lever: 'Lever', ashby: 'Ashby' }

const DAY = 864e5
/* "today", "3 days", "7 weeks", "5 months", "4 years" */
export function ageOf(date) {
  const days = Math.max(0, -daysUntil(date))
  if (days < 1) return 'today'
  if (days < 21) return count(days, 'day')
  if (days < 70) return count(Math.round(days / 7), 'week')
  return days < 365 ? count(Math.round(days / 30.4), 'month') : count(Math.round(days / 365), 'year')
}
/* "Mon 9 Nov 2026, 21:51", on the user's own clock. */
export const exactly = (text) => {
  const date = new Date(text)
  return `${date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replace(',', '')}, ${timeOf(date)}`
}

export function describeFind(post) {
  const published = post.published_at && new Date(post.published_at)
  const closes = post.closes_at && new Date(post.closes_at)
  return {
    ...post,
    published,
    age: published ? ageOf(published) : null,
    fresh: Boolean(published) && Date.now() - published < 7 * DAY,
    closes,
    closesWhen: closes ? dayOf(closes) : null,
    place: post.places.length > 2 ? `${post.places[0]} and ${post.places.length - 1} more` : post.places.join(', '),
    words: `${post.title} ${post.company} ${post.places.join(' ')} ${post.team ?? ''} ${post.skills.join(' ')}`.toLowerCase(),
  }
}

export const sorts = [['skills', 'My skills first'], ['new', 'Newest first']]
export const kinds = [['', 'Any work'], ['remote', 'Remote'], ['hybrid', 'Hybrid'], ['on-site', 'On-site']]
export const levels = [['', 'Any level'], ['student', 'Internship'], ['entry', 'Junior'], ['open', 'Not named'], ['senior', 'Senior']]
export const levelNames = { student: 'Internship', entry: 'Junior', senior: 'Senior' }

/* Every word has to stand somewhere, in any order. */
const hit = (text, query) => query.toLowerCase().split(/\s+/).every((word) => text.includes(word))
const newest = (a, b) => (b.published ?? 0) - (a.published ?? 0)
// Whoever is not a senior yet sees the senior jobs after the others.
const mostSkills = (senior) => (a, b) => Boolean(b.skills.length) - Boolean(a.skills.length) || (senior ? 0 : (a.level === 'senior') - (b.level === 'senior')) || b.skills.length - a.skills.length || newest(a, b)

export function pickFinds(finds, { query = '', work = '', level = '', company = '', sort = 'new', senior = false }) {
  const found = finds.filter((f) => !f.hidden && (!query.trim() || hit(f.words, query.trim())) && (!work || f.work_type === work) && (!company || f.company === company)
    && (!level || (level === 'open' ? !f.level : f.level === level)))
  return found.sort(sort === 'skills' ? mostSkills(senior) : newest)
}

/* Splits a line where one of these words stands, so they can be marked. */
export function cutAt(text, words) {
  const real = words.filter(Boolean)
  if (!real.length) return [[text, false]]
  const signs = real.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length)
  const parts = text.split(new RegExp(`(?<![\\p{L}\\p{N}+#])(${signs.join('|')})(?![\\p{L}\\p{N}+#])`, 'giu'))
  return parts.map((part, i) => [part, i % 2 === 1]).filter(([part]) => part)
}

/* The place in the ad where a quote stands: [part, line], or null. */
export function findQuote(sections, quote) {
  for (const [s, section] of sections.entries()) {
    const l = section.lines.findIndex(([, text]) => text.includes(quote))
    if (l >= 0) return [s, l]
    if (section.title?.includes(quote)) return [s, -1]
  }
  return null
}

/* A link to a board at one of the three services. */
export const isBoardLink = (text) => /^(https:\/\/)?((job-)?boards(\.eu)?\.greenhouse\.io|jobs\.lever\.co|jobs\.ashbyhq\.com)\/\S+$/i.test(text.trim())

export const questionFor = (find) => `Hi, I would like to apply for "${find.title}". Is it open to people who live and work in Pakistan?`
