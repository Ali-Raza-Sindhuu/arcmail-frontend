import { Link } from 'react-router-dom'
import { duties, makerOf, shortName, workOf } from '../../lib/activity.js'
import { count, listed } from '../../lib/inbox.js'
import { card, heading } from '../app/parts.jsx'

/* Which models see something of the emails, what they do, and what never leaves ARCMAIL. */
export default function Models({ models, runs, provider, className = '' }) {
  return (
    <section className={`flex flex-col bg-paper ${card} ${className}`}>
      <h2 className={heading}>Who works for you</h2>
      <p className="mt-2.5 max-w-[60ch] text-[14px] leading-[21px] text-pretty text-mute">Open AI models, all run by {provider} in the United States. The free plan has a limit for each model, so I share the work out.</p>
      <ul className="mt-4">
        {workOf(models, runs).map((m) => (
          <li key={m.name} className="border-b border-line py-3">
            <div className="flex items-baseline justify-between gap-4 text-[14px] leading-6"><span className="min-w-0 font-medium break-words">{shortName(m.name)}<span className="ml-2 text-[13px] font-normal text-mute">{makerOf(m.name)}</span></span><span className="shrink-0 text-[13px] text-mute tabular-nums">{m.calls ? `${count(m.calls, 'question')} this week` : 'Not used this week'}</span></div>
            <p className="text-[14px] leading-5 text-soft first-letter:uppercase">{listed(m.does.flatMap((d) => duties[d]))}.{m.failed > 0 && ` No answer ${m.failed === 1 ? 'once' : `${m.failed} times`}.`}</p>
            {m.free && (
              <div className="mt-2 flex items-center gap-3 text-[13px] leading-[18px] text-mute">
                <span aria-hidden="true" className="h-1.5 w-24 shrink-0 overflow-hidden rounded-full bg-well"><span className="block h-full rounded-full bg-ink" style={{ width: `${(m.free.left / m.free.limit) * 100}%` }} /></span>
                {m.free.left} of {m.free.limit} free questions left, {m.free.when}
              </div>
            )}
          </li>
        ))}
      </ul>
      <h3 className="mt-6 text-[15px] font-normal tracking-[-0.015em]">What they get to see</h3>
      <ul className="mt-2 space-y-1.5 text-[14px] leading-[21px] text-soft">
        <li>The sender, the subject and the first lines of each email.</li>
        <li>The whole text only of job emails, and of emails that get a reply.</li>
        <li>Never your password, your Gmail access or your address book.</li>
      </ul>
      <Link to="/privacy" className="mt-4 self-start text-[14px] font-medium underline underline-offset-4">Read the privacy policy</Link>
    </section>
  )
}
