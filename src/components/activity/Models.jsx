import { Link } from 'react-router-dom'
import { duties, makerOf, shortName, workOf } from '../../lib/activity.js'
import { count, listed } from '../../lib/inbox.js'
import { Fold, card, heading } from '../app/parts.jsx'
import { icons } from '../ui.jsx'

/* Which models see something of the emails, what they do, and what never leaves ARCMAIL. */
export default function Models({ models, runs, provider, className = '' }) {
  return (
    <section className={`flex flex-col bg-paper ${card} ${className}`}>
      <h2 className={heading}>AI models</h2>
      <p className="mt-1 text-[13px] leading-[19px] text-mute">Run by {provider} in the United States</p>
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
      <Fold name="What they see" icon={icons.shield} className="mt-2">
        <ul className="space-y-1.5 text-[14px] leading-[21px] text-soft">
          <li>Sender, subject and first lines of each email</li>
          <li>The whole text only of job emails, and of emails that get a reply</li>
          <li>Never your password, your Gmail access or your address book</li>
        </ul>
      </Fold>
      <Link to="/privacy" className="mt-2 self-start text-[13px] text-mute underline underline-offset-4 hover:text-ink">Privacy policy</Link>
    </section>
  )
}
