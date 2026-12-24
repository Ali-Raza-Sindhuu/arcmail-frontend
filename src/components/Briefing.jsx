import { Link } from 'react-router-dom'
import { categoryById } from '../data/categories.js'
import { count, views } from '../lib/inbox.js'
import { working } from '../lib/steps.js'
import { Progress, card, primary, quiet } from './app.jsx'
import { Icon, LogoTile, icons } from './ui.jsx'

function Task({ email, onDone }) {
  return (
    <li className="flex items-center gap-1 rounded-[12px] hover:bg-page">
      <button type="button" aria-label={`Mark done: ${email.subject}`} title="Mark done" onClick={onDone} className="group grid size-11 shrink-0 place-items-center">
        <span className="grid size-[22px] place-items-center rounded-[7px] border-[1.5px] border-[#8a8a86] text-transparent transition-colors group-hover:border-green group-hover:bg-green group-hover:text-white"><Icon path={icons.check} className="size-3.5" /></span>
      </button>
      <Link to={`/inbox?view=reply&email=${email.id}`} className="flex min-w-0 flex-1 items-center gap-3 py-2.5 pr-3">
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] leading-5 font-medium">{email.todo ?? email.summary}</span>
          <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[13px] leading-[17px] text-mute"><Icon path={categoryById[email.category].icon} className="size-3.5" /><span className="truncate">{email.sender}{email.draft && ', reply ready'}</span></span>
        </span>
        {email.dueWhen && <span className={`shrink-0 rounded-[7px] px-2 py-0.5 text-[12px] font-medium ${email.dueRank === 0 ? 'bg-red-tint text-red' : 'bg-well text-soft'}`}><span className="inline-block first-letter:uppercase">{email.dueWhen}</span></span>}
      </Link>
    </li>
  )
}

/* The agent's report: what to do first, in plain words, and what can wait. */
export default function Briefing({ emails, gmail, step, startAgent, change, className = '' }) {
  const read = emails.filter((e) => e.read)
  const waiting = emails.length - read.length
  const tasks = read.filter(views.reply.match).sort((a, b) => b.total - a.total)
  const urgent = tasks.filter((e) => e.level === 'Urgent').length
  const first = tasks.slice(0, 6)
  const calm = read.filter((e) => !e.done && !e.needs_action)
  const bulk = calm.filter((e) => e.category === 'newsletters' || e.category === 'promotions').length

  const title = step ? working(step, gmail)
    : !read.length ? 'I can read your emails and tell you what matters'
      : !tasks.length ? 'You have nothing to do'
        : urgent ? `${count(urgent, 'email needs', 'emails need')} you first` : `${count(tasks.length, 'thing')} to do, nothing urgent`
  const note = step ? 'This can take a minute or two. Please keep this page open.'
    : !read.length && gmail ? 'I only read. I never send or delete anything. The sender, subject and a short preview of your last 30 emails go to Groq, the AI service.'
    : !read.length ? `I read the last ${count(emails.length, 'email')}, sort them, and prepare replies. I never send or delete anything.`
      : [
          tasks.length > first.length && `${count(tasks.length - first.length, 'more task')} in your inbox.`,
          calm.length > 0 && `${count(calm.length, 'other email')} can wait${bulk ? `, including ${count(bulk, 'newsletter or offer', 'newsletters and offers')}` : ''}.`,
        ].filter(Boolean).join(' ')

  return (
    <section aria-label="Your briefing" aria-busy={Boolean(step)} className={`${card} ${className}`}>
      <div className="flex flex-wrap items-center gap-3">
        <LogoTile className={`size-10 rounded-[12px] ${step ? 'animate-pulse' : ''}`} />
        <div role="status" className="min-w-0 flex-1 basis-56">
          <h2 className="text-[19px] leading-6 font-semibold tracking-[-0.02em]">{title}</h2>
          <p className="mt-0.5 text-[14px] leading-5 text-mute">{note}</p>
        </div>
        {!step && gmail?.active !== false && (waiting || !read.length
          ? <button type="button" onClick={() => startAgent()} className={primary}>{read.length ? `Read ${waiting} more` : 'Read my emails'}</button>
          : (
            <div className="flex flex-wrap gap-2">
              {gmail && <button type="button" onClick={() => startAgent()} className={quiet}><Icon path={icons.mail} />Check now</button>}
              <button type="button" onClick={() => startAgent(true)} title="Reads all emails here from the start" className={quiet}><Icon path={icons.refresh} />Read again</button>
            </div>
          ))}
      </div>
      <Progress step={step} label="Emails read" />
      {!step && first.length > 0 && <ul className="-mx-2 mt-3">{first.map((e) => <Task key={e.id} email={e} onDone={() => change(e.id, { done: true })} />)}</ul>}
    </section>
  )
}
