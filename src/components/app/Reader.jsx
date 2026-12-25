import { useState } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { api } from '../../lib/api.js'
import { isRuled } from '../../lib/activity.js'
import { listed, when } from '../../lib/inbox.js'
import { tellDeeds } from '../../lib/rules.js'
import { useApp } from '../../lib/store.jsx'
import { ease } from '../motion.jsx'
import { notify } from '../Toaster.jsx'
import Avatar from './Avatar.jsx'
import { GmailMark, Icon, icons } from '../ui.jsx'
import Popover, { GroupOptions } from './Popover.jsx'
import ReplyDesk from './ReplyDesk.jsx'
import { Due, GroupChip, Level, bar, quiet } from './parts.jsx'

/* How sure a category is: two models sort every email, and neither knows what the other one says. */
const sure = { high: ['Two models agree', 3], medium: ['They agree on the main category', 2], low: ['Two models do not agree', 1] }
const tool = 'grid size-9 shrink-0 place-items-center rounded-[10px] text-soft transition-colors hover:bg-page hover:text-ink disabled:pointer-events-none disabled:opacity-30'

// With a real minus sign.
const points = (n) => String(n).replace('-', '−')

/* Three small bars, like the signal of a phone. */
export function Sure({ value, className = '' }) {
  if (!sure[value]) return null
  const [words, bars] = sure[value]
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span aria-hidden="true" className="flex items-end gap-[3px]">{[1, 2, 3].map((n) => <span key={n} style={{ height: 3 + n * 3 }} className={`w-1 rounded-[1.5px] ${n <= bars ? 'bg-ink' : 'bg-edge'}`} />)}</span>{words}
    </span>
  )
}

/* The reply to this email, or the offer to write one. An email that may be a trick gets none. */
function Answer({ email }) {
  const [asked, setAsked] = useState(false)
  if (email.warning || !email.read) return null
  if (!email.reply && !email.needs_reply && !asked) return <button type="button" onClick={() => setAsked(true)} className={`mt-6 ${quiet}`}><Icon path={icons.reply} />Write a reply</button>
  return <section aria-label="Reply" className="mt-7 border-t border-line pt-6"><ReplyDesk email={email} reply={email.reply} /></section>
}

/* The text as it came. Links stay plain text on purpose: the user sees where they lead before opening them in Gmail.
   `whole` says if there is more than the first lines, and `path` where to get it. */
export function Body({ email, path = `/emails/${email.id}/text`, whole = email.source === 'gmail', className = 'mt-6' }) {
  const [text, setText] = useState(null)
  const [busy, setBusy] = useState(false)
  const load = async () => {
    setBusy(true)
    try {
      setText((await api(path)).text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim())
    } catch (error) {
      notify({ variant: 'error', title: 'I could not open the email', message: error.message })
    }
    setBusy(false)
  }
  return (
    <div className={`text-[14px] leading-6 text-soft ${className}`}>
      {text === null ? <p className="break-words">{email.snippet}</p> : <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, ease }} className="break-words whitespace-pre-line">{text}</motion.p>}
      {whole && text === null && <button type="button" disabled={busy} onClick={load} className="mt-2 text-[14px] font-medium text-ink underline underline-offset-4 disabled:opacity-50">{busy ? 'Getting it from Gmail' : 'Read the whole email'}</button>}
    </div>
  )
}

/* Why the email is in this category and at this place in the list. Everything here can be checked and changed. */
function Sorted({ email, onMove }) {
  const { shelf } = useApp()
  const moved = email.by_user && email.aiGroup && email.aiGroup.id !== email.group.id
  const ruled = isRuled(email)
  const other = !email.by_user && !ruled && email.otherGroup
  const marks = email.rules.map((mark) => ({ ...mark, deeds: tellDeeds(mark, email, shelf) })).filter((mark) => mark.deeds.length)
  return (
    <section className="mt-6 border-t border-line pt-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h3 className="text-[15px] font-normal tracking-[-0.015em]">How I sorted it</h3>
        {!email.by_user && !ruled && <Sure value={email.sure} className="text-[13px] text-mute" />}
      </div>
      <p className="mt-2 text-[14px] leading-[21px] text-pretty text-soft">
        {moved ? `You moved it here. I had put it in ${email.aiGroup.path}, and I learn from that.` : email.by_user ? 'You chose this category.' : ruled ? `Your rule decides this. By myself I had put it in ${email.aiGroup?.path ?? 'another category'}.` : email.why ?? 'I have no reason saved for this email. Read your emails again to get one.'}
      </p>
      {other && <p className="mt-3 flex flex-wrap items-center gap-2 text-[14px] text-mute">The other idea was <button type="button" onClick={() => onMove(other.id)} title={`Move to ${other.path}`} className="rounded-full transition-opacity hover:opacity-75"><GroupChip group={other} /></button></p>}
      {marks.map((mark) => <p key={mark.id} className="mt-3 flex gap-2.5 text-[14px] leading-5 text-soft"><Icon path={icons.rules} className="mt-0.5 size-4 text-soft" /><span>Your rule <Link to="/rules" className="font-medium text-ink underline underline-offset-4">{mark.name}</Link> {listed(mark.deeds)}.</span></p>)}
      <ul className="mt-4 space-y-2 rounded-[16px] bg-page p-4 text-[14px] leading-5 text-soft">
        {email.reasons.map((r) => <li key={r.label} className="flex justify-between gap-4">{r.label}<span className="text-mute tabular-nums">{r.points > 0 && '+'}{points(r.points)}</span></li>)}
        {!email.reasons.length && <li className="text-mute">Nothing in this email gives it points.</li>}
        <li className="flex justify-between gap-4 border-t border-edge pt-2 font-medium text-ink">{email.level} priority<span className="tabular-nums">{points(email.total)}</span></li>
      </ul>
      {!email.warning && <Link to={`/rules?like=${email.id}`} className={`mt-4 ${quiet} !h-9 !text-[13px]`}><Icon path={icons.rules} />Always do something with emails like this</Link>}
      {email.run_id && <p className="mt-3 text-[13px] leading-[18px] text-mute">I read it {when(email.read_at)}. <Link to={`/activity?run=${email.run_id}`} className="font-medium text-ink underline underline-offset-4">See this run</Link></p>}
    </section>
  )
}

/* One email: what it is, what to do, the text, the draft, and how it was sorted. `onStep` opens the one before or after it. */
export default function Reader({ email, onBack, onStep, first, last }) {
  const { change, jobs } = useApp()
  const move = (category_id) => change(email.id, { category_id })
  const job = jobs.find((j) => j.emails.some((e) => e.email_id === email.id))
  return (
    <article className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className={bar}>
        <button type="button" onClick={onBack} className="flex h-10 items-center gap-1 rounded-[10px] pr-3 text-[14px] font-medium lg:hidden"><Icon path={icons.back} />Back</button>
        <button type="button" disabled={first} onClick={() => onStep(-1)} aria-label="Email before" title="Email before (K)" className={`${tool} max-lg:hidden`}><Icon path={icons.back} className="size-[18px]" /></button>
        <button type="button" disabled={last} onClick={() => onStep(1)} aria-label="Next email" title="Next email (J)" className={`${tool} max-lg:hidden`}><Icon path={icons.next} className="size-[18px]" /></button>
        {email.url && <a href={email.url} target="_blank" rel="noopener noreferrer" className="ml-auto flex h-9 items-center gap-2 rounded-[10px] px-3 text-[14px] font-medium transition-colors hover:bg-page"><GmailMark className="h-3 w-4" /><span className="max-sm:hidden">Open in Gmail</span></a>}
        <button type="button" onClick={() => change(email.id, { done: !email.done })} title={email.done ? undefined : 'Mark done (E)'} className={`flex h-9 items-center gap-2 rounded-[10px] px-3 text-[14px] font-medium transition-colors hover:bg-page ${email.url ? '' : 'ml-auto'}`}><Icon path={email.done ? icons.refresh : icons.check} />{email.done ? 'Move back' : 'Mark done'}</button>
      </div>

      {/* The space at the end keeps the last lines above a toast. */}
      <div className="relative min-h-0 flex-1 overflow-y-auto px-5 pt-6 pb-28 lg:px-8">
        <div className="flex items-center gap-3 text-[14px] leading-5">
          <Avatar name={email.sender} className="size-10 rounded-[12px] text-[15px]" />
          <span className="min-w-0"><span className="block truncate font-medium">{email.sender}</span>{email.address && email.address !== email.sender && <span className="block truncate text-[13px] text-mute">{email.address}</span>}</span>
          <time dateTime={email.received_at} title={email.date.toLocaleString('en-GB')} className="ml-auto shrink-0 self-start text-[13px] text-mute">{email.time}</time>
        </div>
        <h2 className="mt-4 text-[20px] leading-7 font-normal tracking-[-0.035em] text-balance">{email.subject}</h2>
        {email.read && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Popover label={`Category: ${email.group.path}. Change it`} look="max-w-full rounded-full transition-opacity hover:opacity-75" button={<GroupChip group={email.group} />}>
              {(close) => <GroupOptions value={email.group.id} onPick={(id) => { close(); if (id !== email.group.id) move(id) }} />}
            </Popover>
            <Level level={email.level} /><Due email={email} />
            {email.answered && <span className="rounded-[7px] bg-well px-2 py-0.5 text-[12px] leading-[18px] font-medium text-ink">You answered in Gmail</span>}
          </div>
        )}

        {email.warning && (
          <p role="alert" className="mt-5 flex gap-3 rounded-[18px] bg-well p-4 text-[14px] leading-[21px] text-ink"><Icon path={icons.alert} className="mt-0.5 size-[18px]" /><span><span className="block font-medium">Be careful with this email</span>{email.warning}</span></p>
        )}
        {!email.read ? <p className="mt-5 rounded-[18px] bg-page p-5 text-[14px] leading-6 text-mute">{email.tries ? 'No AI model gave me a usable answer about this email. Read it yourself here, or let me try again on the activity page.' : 'I have not read this email yet. Start me on the overview.'}</p>
          : email.todo ? (
            <section className="mt-4 rounded-[16px] bg-page p-4">
              <h3 className="text-[13px] text-mute">{email.done ? 'This is done' : 'What to do'}</h3>
              <p className="mt-1 text-[15px] leading-[22px] font-medium">{email.todo}</p>
              <p className="mt-1 text-[14px] leading-[21px] text-soft">{email.summary}</p>
            </section>
          ) : <section className="mt-4 rounded-[16px] bg-page p-4"><h3 className="text-[13px] text-mute">In short, nothing to do</h3><p className="mt-1 text-[14px] leading-[21px]">{email.summary}</p></section>}

        {job && (
          <Link to={`/jobs?job=${job.id}`} className="mt-2 flex items-center gap-3 rounded-[16px] border border-line p-2.5 pr-4 text-[14px] leading-5 transition-colors hover:border-ink">
            <Avatar name={job.company} className="size-9 rounded-[11px] text-[14px]" />
            <span className="min-w-0 flex-1"><span className="block truncate font-medium">{job.title}</span><span className="block truncate text-[13px] leading-[18px] text-mute">{job.company}, in your jobs</span></span>
            <span className={`shrink-0 rounded-[7px] px-2 py-0.5 text-[12px] leading-[18px] font-medium ${job.stage.tone}`}>{job.stage.name}</span>
          </Link>
        )}

        <Body email={email} />
        <Answer email={email} />
        {email.read && <Sorted email={email} onMove={move} />}
      </div>
    </article>
  )
}
