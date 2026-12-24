import { count, dayOf, dueWhen } from './inbox.js'

/* The stages of an application, in order. `closed` stands outside the path. */
export const stages = [
  { id: 'applied', name: 'Applied', tone: 'bg-well text-soft' },
  { id: 'in_review', name: 'In review', tone: 'bg-amber-tint text-amber' },
  { id: 'interview', name: 'Interview', tone: 'bg-violet-tint text-violet' },
  { id: 'offer', name: 'Offer', tone: 'bg-green-tint text-green' },
  { id: 'rejected', name: 'Closed', tone: 'bg-red-tint text-red' },
]
export const stageById = Object.fromEntries(stages.map((s) => [s.id, s]))

const daysSince = (date) => Math.round((new Date().setHours(0, 0, 0, 0) - new Date(date).setHours(0, 0, 0, 0)) / 864e5)
function ago(text) {
  const date = new Date(text)
  const days = daysSince(date)
  return days <= 0 ? 'today' : days === 1 ? 'yesterday' : days < 30 ? `${count(days, 'day')} ago` : `on ${dayOf(date)}`
}

/* Turns a job from the API into what the pages show. */
export function describeJob(job) {
  const late = job.deadline && new Date(job.deadline) < new Date()
  return {
    ...job,
    title: job.role || 'Job title not named',
    stage: stageById[job.status],
    appliedWhen: ago(job.applied_at),
    updatedWhen: ago(job.updated_at),
    late: Boolean(late),
    dueWhen: job.deadline ? dueWhen(job.deadline) : null,
    emails: job.emails.map((e) => ({ ...e, when: dayOf(new Date(e.received_at)) })),
  }
}

export const jobViews = [
  { id: 'all', name: 'All', match: () => true },
  { id: 'active', name: 'Active', match: (j) => j.status !== 'rejected' },
  { id: 'interview', name: 'Interviews', match: (j) => j.status === 'interview' },
  { id: 'offer', name: 'Offers', match: (j) => j.status === 'offer' },
  { id: 'rejected', name: 'Closed', match: (j) => j.status === 'rejected' },
]
