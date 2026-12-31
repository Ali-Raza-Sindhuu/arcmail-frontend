import { describeApplication } from './apply.js'
import { count, dayOf, daysUntil, dueWhen } from './inbox.js'

/* The way of a job, in order. The last two stand beside the way. */
export const stages = [
  { id: 'found', name: 'Found', tone: 'bg-well text-soft' },
  { id: 'saved', name: 'Saved', tone: 'bg-well text-soft' },
  { id: 'applied', name: 'Applied', tone: 'bg-well text-soft' },
  { id: 'in_review', name: 'In review', tone: 'bg-well text-ink' },
  { id: 'interview', name: 'Interview', tone: 'bg-[#d3d3d3] text-ink' },
  { id: 'offer', name: 'Offer', tone: 'bg-ink text-white' },
  { id: 'rejected', name: 'Rejected', tone: 'bg-well text-ink' },
  { id: 'passed', name: 'Not for me', tone: 'bg-well text-soft' },
]
export const way = stages.slice(0, 6)
export const stageById = Object.fromEntries(stages.map((s) => [s.id, s]))
/* How long they have been silent, counted in days of the calendar like everywhere else. */
export const quietDays = (job) => Math.max(1, -daysUntil(new Date(job.follow_up.since)))

/* What the user can look for. The first word is what the server knows. */
export const jobTypes = [['internship', 'Internship'], ['working student', 'Working student'], ['part-time', 'Part-time'], ['full-time', 'Full-time'], ['freelance', 'Freelance'], ['temporary', 'Temporary']]
export const workTypes = [['remote', 'Remote'], ['hybrid', 'Hybrid'], ['on-site', 'On-site']]
export const nameOfType = Object.fromEntries([...jobTypes, ...workTypes])
const levelName = { student: 'For students', entry: 'For beginners', mid: 'Some experience', senior: 'Senior' }

export const nameOf = (job) => (job.role ? `${job.role}, ${job.company}` : job.company)

export function ago(text) {
  const date = new Date(text)
  const days = -daysUntil(date)
  return days <= 0 ? 'today' : days === 1 ? 'yesterday' : days < 30 ? `${count(days, 'day')} ago` : `on ${dayOf(date)}`
}

const worth = { yes: 0, partly: 1, no: 2 }
const words = (score) => (score >= 80 ? 'Strong fit' : score >= 60 ? 'Good fit' : score >= 40 ? 'Fits in part' : 'Weak fit')

/* How the job and the user go together. Null until the two were compared. */
function fitOf({ needs, score, outdated }) {
  if (!needs.length || !needs[0].fit) return null
  const has = (fit) => needs.filter((n) => n.fit === fit)
  return {
    score, outdated, met: has('yes').length, partly: has('partly').length, missing: has('no').map((n) => n.need),
    words: score === null ? `You show ${has('yes').length} of ${needs.length}` : words(score),
    // For the bars: what is met comes first.
    bars: [...needs].sort((a, b) => worth[a.fit] - worth[b.fit]),
  }
}

/* What has happened with a job: its emails and what the user did, the newest first. */
function storyOf(job) {
  const did = { pasted: 'You pasted the job ad', saved: 'You saved it', applied: 'You applied', rejected: 'You closed it', passed: 'You did not want it', found: 'You put it back' }
  const mine = job.history.map((h) => ({ key: h.at + h.did, at: new Date(h.at), text: h.did === 'followed' ? 'You asked them again' : h.did === 'stayed' ? `You said no${h.email ? ` to "${h.email}"` : ''}` : h.email && h.to ? `You said yes: ${stageById[h.to]?.name}, after "${h.email}"` : h.did === 'sent' ? `You applied. It went to ${h.address} with "${h.cv}"` : did[h.to ?? h.did] ?? `You moved it to ${stageById[h.to]?.name ?? 'another stage'}` }))
  const emails = job.emails.map((e) => ({ key: e.id, at: new Date(e.received_at), email: e }))
  return [...mine, ...emails].sort((a, b) => b.at - a.at)
}

/* Turns a job from the API into what the pages show. */
export function describeJob(job) {
  const passed = (text) => Boolean(text && new Date(text) < new Date())
  const { status } = job
  const waiting = status === 'applied' || status === 'in_review'
  // The last thing that happened: an email from them, or the application of the user.
  const appliedLast = Boolean(job.applied_at) && new Date(job.applied_at) > new Date(job.updated_at)
  const last = appliedLast ? job.applied_at : job.updated_at
  const open = status === 'found' || status === 'saved'
  return {
    ...job,
    title: job.role || 'Job title not named',
    stage: stageById[status],
    // One the user can still apply for, one they have applied for, or one that is over.
    open,
    application: describeApplication(job, open),
    over: status === 'rejected' || status === 'passed',
    level: levelName[job.level],
    appliedWhen: job.applied_at && ago(job.applied_at),
    last: new Date(last),
    lastWhen: ago(last),
    late: passed(job.deadline),
    dueWhen: job.deadline ? dueWhen(job.deadline) : null,
    applyWhen: job.apply_by ? dueWhen(job.apply_by) : null,
    applyLate: passed(job.apply_by),
    // Less than a week left to apply.
    applySoon: Boolean(job.apply_by) && !passed(job.apply_by) && daysUntil(new Date(job.apply_by)) < 7,
    // Days without a word from them.
    silent: waiting && !(job.next_step && !job.step_done_at) ? -daysUntil(new Date(last)) : 0,
    appliedLast,
    fit: fitOf(job),
    // It is time to ask them again. After two tries without an answer nobody has to ask any more.
    follow_up: job.follow_up && { ...job.follow_up, dueAt: new Date(job.follow_up.due), now: new Date(job.follow_up.due) <= new Date() && !job.follow_up.enough },
    papersBy: Object.fromEntries(job.papers.map((p) => [p.kind, p])),
    story: storyOf(job),
  }
}

// A job that may be a fake comes last, no matter how well it seems to fit.
const byNews = (a, b) => b.last - a.last
const byFit = (a, b) => Boolean(a.warning) - Boolean(b.warning) || (b.score ?? -1) - (a.score ?? -1) || byNews(a, b)
// The user's turn comes first, the closest date on top.
const turn = (job) => (job.due ? new Date(job.due) : job.next_step && !job.step_done_at && !job.late ? 8e15 : 9e15)
const byTurn = (a, b) => turn(a) - turn(b) || byNews(a, b)

// The agent has done its part, and the user decides.
const yours = (job) => Boolean(job.suggestion || job.follow_up?.now || job.application?.ready || job.application?.toSend)

/* The list, in the order in which it helps: what is going on first, then the open jobs that fit best. */
export function sortJobs(jobs, stage, query) {
  const wanted = query.trim().toLowerCase()
  const found = jobs.filter((j) => (stage ? j.status === stage : !j.over) && (!wanted || `${j.company} ${j.role} ${j.location ?? ''} ${j.needs.map((n) => n.need).join(' ')}`.toLowerCase().includes(wanted)))
  return [
    { id: 'ready', name: 'Waits for your yes', jobs: found.filter(yours).sort(byFit) },
    { id: 'mine', name: 'Your applications', jobs: found.filter((j) => !j.open && !j.over && !yours(j)).sort(byTurn) },
    { id: 'open', name: 'Open jobs', jobs: found.filter((j) => j.open && !yours(j)).sort(byFit) },
    { id: 'over', name: stageById[stage]?.name, jobs: found.filter((j) => j.over && !yours(j)).sort(byNews) },
  ].filter((part) => part.jobs.length)
}

const same = (text) => text.toLowerCase().replace(/[^\p{L}\p{N}+#]/gu, '')

/* What the open jobs ask for and the profile does not show, the most wanted first: [{ need, jobs: 3 }]. */
export function gaps(jobs) {
  const found = new Map()
  for (const job of jobs.filter((j) => j.open && j.fit)) {
    for (const { need, fit, kind } of job.needs) {
      if (fit !== 'no' || kind === 'language') continue
      const old = found.get(same(need)) ?? { need, jobs: 0 }
      found.set(same(need), { ...old, jobs: old.jobs + 1 })
    }
  }
  return [...found.values()].sort((a, b) => b.jobs - a.jobs)
}
