import { count } from './inbox.js'

/* What the agent is doing, in simple words. */
export function working({ step, done, total, again, seconds }, gmail) {
  if (step === 'understand') return done ? `I have read ${done} of ${total} emails` : `Reading ${count(total, 'email')}`
  if (step === 'check') return again ? `Checking ${count(again, 'answer')} again` : 'Checking my answers'
  if (step === 'draft') return `Writing ${count(total, 'draft reply', 'draft replies')}`
  if (step === 'jobs_find') return 'Looking for job emails'
  if (step === 'jobs_read') return done ? `I have read ${done} of ${total} job emails` : `Reading ${count(total, 'job email')}`
  if (step === 'wait') return `The free AI plan needs a short break. I continue in ${seconds} seconds`
  return gmail ? 'Getting your last 30 emails from Gmail' : 'Opening your emails'
}
