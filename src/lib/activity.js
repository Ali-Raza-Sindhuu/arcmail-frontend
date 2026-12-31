import { count, sum, when } from './inbox.js'
import { tellRun } from './steps.js'

/* The steps of all agents in plain words, in the order of the picture. Steps without a name only hand things on. */
const names = {
  read: 'Get the emails', guard: 'Look for tricks', plan: 'Make your categories', understand: 'Read and sort', second: 'Second opinion', check: 'Check the answers', settle: 'Decide in doubt', grow: 'Look for a new category', rules: 'Follow your rules',
  look_read: 'Read the job boards', jobs_find: 'Find job emails', jobs_open: 'Open the whole text', jobs_guard: 'Look for tricks and damage', jobs_read: 'Read the jobs', jobs_ad: 'Read the job ad', jobs_match: 'Compare with your profile', jobs_pick: 'Choose jobs to apply for', jobs_apply: 'Prepare applications',
  draft: 'Write replies', brief: 'Write the briefing', cv_read: 'Read your CV',
  paper_letter: 'Write a cover letter', paper_note: 'Write to a recruiter', paper_follow: 'Ask again', paper_talk: 'Get you ready for the interview', paper_cv: 'Make a CV for one job',
  rule_read: 'Understand your rule', style: 'Learn how you write', ask: 'Answer your question',
}
const all = (steps, key) => sum(steps.map((s) => s[key] ?? 0))

/* What came out of each step. `of(name)` gives the steps with that name, because one can say something about another. */
const results = {
  read: (steps) => count(all(steps, 'emails'), 'email'),
  guard: (steps) => `${all(steps, 'found') ? `${count(all(steps, 'found'), 'trick')} in ` : 'No trick in '}${count(all(steps, 'emails'), 'email')}${steps.some((s) => s.by_model === false) ? ', simple check only' : ''}`,
  jobs_guard: (steps, run) => `${[all(steps, 'found') && count(all(steps, 'found'), 'trick'), run.result.aside && `${run.result.aside} set aside`].filter(Boolean).join(', ') || 'All fine'}${steps.some((s) => s.by_model === false) ? ', simple check only' : ''}`,
  jobs_apply: (steps, run) => (run.kind === 'apply' ? '' : count(run.result.applications ?? 0, 'application')),
  plan: (steps) => (all(steps, 'made') ? count(all(steps, 'made'), 'category', 'categories') : 'Yours stay'),
  grow: (steps) => (all(steps, 'made') ? count(all(steps, 'made'), 'new category', 'new categories') : 'None needed'),
  understand: (steps, run) => `${count(run.result.read ?? 0, 'email')}, ${count(run.result.tasks ?? 0, 'task')}`,
  second: (steps, run, of) => (all(of('agree'), 'of') ? `${all(of('agree'), 'same')} of ${all(of('agree'), 'of')} the same` : 'No answer this time'),
  check: (steps) => (all(steps, 'again') ? `${count(all(steps, 'again'), 'answer')} asked again` : 'Everything adds up'),
  settle: (steps) => `${count(all(steps, 'emails'), 'email')}, ${all(steps, 'moved')} moved`,
  rules: (steps, run) => (run.kind === 'rule' ? `${count(run.result.tried ?? 0, 'email')} checked` : all(steps, 'emails') ? count(all(steps, 'emails'), 'email') : 'Nothing to do'),
  jobs_read: (steps, run) => `${count(run.result.read ?? 0, 'email')}${run.result.dropped ? `, ${count(run.result.dropped, 'fact')} left out` : ''}`,
  look_read: (steps, run) => `${count(run.result.ads ?? 0, 'job')}, ${run.result.open ?? 0} open to you`,
  jobs_match: (steps, run) => (run.result.compared ? count(run.result.compared, 'job') : ''),
  draft: (steps, run) => (run.kind === 'reply' ? '' : count(steps.length, 'reply', 'replies')),
}
// A quick step that only counts if it has something to say.
const quietly = { settle: 'emails', grow: 'emails', rules: 'emails', brief: null, jobs_pick: 'jobs' }

/* The rows of the picture: every step with its times, and inside them the questions to a model. */
export function lanesOf(run) {
  const of = (name) => run.steps.filter((s) => s.name === name)
  return Object.keys(names).filter((name) => of(name).some((s) => s.calls.length || s.ms > 300 || s.failed || !(name in quietly) || s[quietly[name]])).map((name) => {
    const steps = of(name)
    return { id: name, name: run.kind === 'reply' ? 'Write the reply' : run.kind === 'apply' ? 'Work on your application' : names[name], result: results[name]?.(steps, run, of) ?? '', steps: [...steps].sort((a, b) => a.at - b.at), failed: steps.some((s) => s.failed) }
  })
}
export const stepName = (name) => names[name] ?? name

export const lengthOf = (run) => Math.max(1, ...run.steps.map((s) => s.at + s.ms))

const say = (s) => (s < 60 ? `${s} s` : s % 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s / 60} min`)
/* The marks on the time line, at most seven: [[milliseconds, "10 s"], ...] */
export function ticks(ms) {
  const step = [0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600].find((s) => ms / 1000 / s <= 6) ?? 1200
  return Array.from({ length: Math.floor(ms / 1000 / step) + 1 }, (_, i) => [i * step * 1000, say(i * step)])
}

/* "3.2 seconds" for a question to a model */
export const took = (ms) => (ms < 60_000 ? `${(ms / 1000).toFixed(1)} seconds` : say(Math.round(ms / 1000)))

const makers = { openai: 'OpenAI', qwen: 'Alibaba' }
export const shortName = (model) => model.split('/').at(-1)
export const makerOf = (model) => (model.startsWith('gpt-') ? 'OpenAI' : makers[model.split('/')[0]])

/* One run the way the list shows it. */
export function describeRun(run, replies) {
  const reply = replies.find((r) => r.id === run.result.reply)
  const trouble = run.state === 'failed' || run.state === 'stopped'
  const story = run.kind === 'reply' ? `I wrote a reply${reply?.to_name ? ` to ${reply.to_name}` : ''}.`
    : run.kind === 'rule' ? (run.result.tried ? `I tried a rule on ${count(run.result.tried, 'email')}.` : 'I made a rule of your words.')
    : run.kind === 'ask' ? `I answered a question${run.result.looked ? ` and looked something up ${run.result.looked === 1 ? 'once' : `${run.result.looked} times`}` : ''}.`
    : run.kind === 'style' ? 'I learned how you write.'
    : run.kind === 'paper' ? 'I wrote something for one of your jobs.'
    : run.kind === 'apply' ? 'I worked on one of your applications.'
    : run.kind === 'cv' ? `I read your CV${run.result.skills ? ` and found ${count(run.result.skills, 'skill')}` : ''}.` : tellRun(run)
  return {
    ...run, trouble,
    story: run.state === 'working' ? 'I am working on it now.' : trouble ? 'I could not finish.' : story,
    reason: trouble ? run.error ?? 'I stopped before I was done.' : '',
    ms: run.finished_at ? new Date(run.finished_at) - new Date(run.started_at) : null,
    when: when(run.started_at),
    questions: sum(Object.values(run.usage).map((u) => u.calls)),
    tokens: sum(Object.values(run.usage).map((u) => u.in + u.out)),
  }
}

/* What each model is asked to do. */
export const duties = { read: ['makes your categories', 'reads your emails', 'writes replies', 'decides in doubt'], second: ['gives the second opinion'], guard: ['looks for tricks'], jobs: ['reads jobs', 'writes applications'], rules: ['checks your rules'], chat: ['answers your questions'], spare: ['steps in when another one cannot answer'] }

const DAY = 864e5
/* The models with what they did in the last seven days, and what the free plan had left when they were asked last. */
export function workOf(models, runs) {
  return models.map(({ name, does }) => {
    const mine = runs.filter((r) => r.usage[name] && Date.now() - new Date(r.started_at) < 7 * DAY)
    const last = mine.find((r) => r.usage[name].left !== undefined && Date.now() - new Date(r.started_at) < DAY)
    return {
      name, does, calls: sum(mine.map((r) => r.usage[name].calls)), tokens: sum(mine.map((r) => r.usage[name].in + r.usage[name].out)), failed: sum(mine.map((r) => r.usage[name].failed ?? 0)),
      free: last ? { left: last.usage[name].left, limit: last.usage[name].limit, when: when(last.started_at) } : null,
    }
  })
}

/* How each category was decided. Every read email is in exactly one of these. */
export const decisions = [
  { id: 'agreed', name: 'Two models agree', color: '#0f0f0f', match: (e) => e.sure === 'high' },
  { id: 'near', name: 'They agree on the main category', color: '#5c5c5c', match: (e) => e.sure === 'medium' },
  { id: 'apart', name: 'They do not agree', color: '#8a8a8a', match: (e) => e.sure === 'low' },
  { id: 'yours', name: 'You decided', color: '#adadad', match: () => false },
  { id: 'rule', name: 'Your rule decided', color: '#c8c8c8', match: () => false },
  { id: 'alone', name: 'Only one model looked at it', color: '#dedede', match: () => true },
]
export function decisionOf(email) {
  if (email.by_user) return 'yours'
  if (isRuled(email)) return 'rule'
  return decisions.find((d) => d.match(email)).id
}
/* A rule of the user has chosen the category. */
export const isRuled = (e) => !e.by_user && e.rules.some((mark) => mark.did.category_id)
/* The user can settle these with one click. */
export const isUnsure = (e) => e.read && !e.by_user && !isRuled(e) && Boolean(e.otherGroup)

/* The parts of the exam, the most important first. */
export const marks = {
  category: 'Right category', trick: 'Tricks found, and no false alarm', action: 'Something to do or not', reply: 'Needs a reply or not', deadline: 'Right date', level: 'Right priority',
}
export const mistakeAbout = { category: 'Category', trick: 'Trick', action: 'Something to do', reply: 'Needs a reply', deadline: 'Date', level: 'Priority' }
