import { count, listed } from './inbox.js'

/* What the agent is doing, in simple words. */
export function working({ step, done, total, again, seconds, emails, made, doing }, gmail) {
  if (step === 'plan') return made === undefined ? `Looking at ${count(emails, 'email')} to make your categories` : made ? `I made ${count(made, 'category', 'categories')} for your emails` : 'Your categories stay as they are'
  if (step === 'grow') return made ? `I made ${count(made, 'new category', 'new categories')}` : `Looking for a better place for ${count(emails ?? 0, 'email')}`
  if (step === 'agree') return 'Comparing two opinions'
  if (step === 'skip') return 'No model could read one email. I go on with the others'
  if (step === 'settle') return `Deciding about ${count(emails, 'email')} my two models do not agree on`
  if (step === 'rules') return `Your rules handled ${count(emails, 'email')}`
  if (step === 'look_read') return total ? done ? `I have read ${done} of ${total} job boards` : `Reading ${count(total, 'job board')}` : 'Going to the job boards'
  if (step === 'jobs_ad') return 'Reading the job ad'
  if (step === 'jobs_guard') return `Looking for tricks and damage in ${count(emails, 'email')}`
  if (step === 'jobs_pick') return 'Choosing the jobs to apply for'
  if (step === 'jobs_apply') return doing === 'write' ? 'Writing the email to go with your CV' : 'Making a CV for this job'
  if (step === 'jobs_match') return `Comparing ${count(total, 'thing')} they ask for with your profile`
  if (step === 'guard') return `Looking for tricks in ${count(emails, 'email')}`
  if (step === 'understand') return done ? `I have read ${done} of ${total} emails` : `Reading ${count(total, 'email')}`
  if (step === 'check') return again ? `Checking ${count(again, 'answer')} again` : 'Checking my answers'
  if (step === 'draft') return done ? `I have written ${done} of ${count(total, 'reply', 'replies')}` : `Writing ${count(total, 'reply', 'replies')}`
  if (step === 'brief') return 'Writing your briefing'
  if (step === 'jobs_find') return 'Looking for job emails'
  if (step === 'jobs_read') return done ? `I have read ${done} of ${total} job emails` : `Reading ${count(total, 'job email')}`
  if (step === 'wait') return `The free AI plan needs a short break. I continue in ${seconds} seconds`
  return gmail ? 'Getting your last 30 emails from Gmail' : 'Opening your emails'
}

/* Where on the line from Gmail to the user this step happens. */
export const stationOf = { start: 'mail', read: 'mail', guard: 'guard', plan: 'sort', understand: 'sort', grow: 'sort', agree: 'sort', skip: 'sort', check: 'sort', settle: 'sort', rules: 'rank', draft: 'write', brief: 'you' }

/* One finished run in one sentence. */
export function tellRun(run) {
  const { read = 0, tasks = 0, replies = 0, warnings = 0, updates = 0, jobs = 0, openings = 0, compared = 0, lost = 0, ruled = 0, categories = 0, applications = 0, aside = 0 } = run.result
  const but = `${aside ? ` I set ${count(aside, 'damaged email')} aside.` : ''}${lost ? ` ${lost} could not be read.` : ''}`
  const made = applications ? `I prepared ${count(applications, 'application')} for you.` : ''
  if (run.kind === 'look') {
    const { boards = 0, ads = 0, open = 0, new: fresh = 0, silent = 0 } = run.result
    return `I read ${count(ads, 'job')} on ${count(boards, 'board')}: ${open} you can do from Pakistan${fresh ? `, ${fresh} new` : ''}.${silent ? ` ${count(silent, 'board')} did not answer.` : ''}`
  }
  if (run.kind === 'jobs') {
    const fits = compared ? `compared ${count(compared, 'job')} with your profile` : ''
    if (!read && made) return made
    if (!read && aside) return but.trim()
    if (!read && lost) return `I could not read ${count(lost, 'job email')}.`
    if (!read) return openings ? `I read a job ad${fits && ` and ${fits}`}.` : fits ? `I ${fits}.` : 'I looked for job emails.'
    const news = [jobs && count(jobs, 'new application'), openings && count(openings, 'open job'), !jobs && updates && count(updates, 'update')].filter(Boolean)
    return `I read ${count(read, 'job email')}: ${news.length ? listed(news) : 'nothing new for you'}${fits && `. I also ${fits}`}.${made && ` ${made}`}${but}`
  }
  const also = [categories && count(categories, 'new category', 'new categories'), tasks && `${count(tasks, 'task')}`, replies && `${count(replies, 'reply', 'replies')} ready`, warnings && count(warnings, 'warning'), ruled && `${ruled} handled by your rules`].filter(Boolean)
  if (!read && lost) return `I could not read ${count(lost, 'email')}.`
  if (!read && ruled) return `Your rules handled ${count(ruled, 'email')}${replies ? `, and I wrote ${count(replies, 'reply', 'replies')}` : ''}.`
  if (!read) return replies ? `I wrote ${count(replies, 'reply', 'replies')}.` : 'I wrote your briefing for the day.'
  return `I read ${count(read, 'email')}${also.length ? `: ${also.join(', ')}` : ', nothing to do'}.${but}`
}
