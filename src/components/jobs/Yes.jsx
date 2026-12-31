import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { count, when } from '../../lib/inbox.js'
import { quietDays, stageById } from '../../lib/jobs.js'
import { useApp } from '../../lib/store.jsx'
import Avatar from '../app/Avatar.jsx'
import { ease } from '../motion.jsx'
import { GmailMark, Icon, icons } from '../ui.jsx'
import { useDesk } from './useDesk.js'

const button = 'inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-4 text-[13px] font-medium whitespace-nowrap transition-colors disabled:pointer-events-none'
const yes = `${button} bg-ink text-white hover:bg-[#2b2b2b]`
const no = `${button} border border-edge bg-paper hover:border-ink`

/* Everything the agent would like to do with the user's jobs. It does none of it before the user has said yes. */
export function asksOf(jobs) {
  return jobs.flatMap((job) => [
    job.suggestion && { key: `move-${job.id}`, kind: 'move', job },
    (job.application?.ready || job.application?.toSend) && { key: `send-${job.id}`, kind: 'send', job },
    job.follow_up?.now && !job.suggestion && { key: `again-${job.id}`, kind: 'again', job },
  ].filter(Boolean))
}

/* From the stage where the job stands to the one the email speaks of. The way between them is dotted until the user says yes; then it is drawn. */
export function Path({ from, to, going = false }) {
  const closed = to === 'rejected'
  return (
    <div className="flex items-center text-[13px] leading-[18px]" aria-label={`From ${stageById[from].name} to ${stageById[to].name}`}>
      <span className="rounded-[8px] bg-ink/[0.09] px-2.5 py-1 font-medium">{stageById[from].name}</span>
      <svg viewBox="0 0 100 24" preserveAspectRatio="none" className="h-6 min-w-10 flex-1" fill="none" aria-hidden="true">
        <path d="M2 12 C 30 -4, 70 28, 98 12" stroke="#8a8a8a" strokeWidth="1.5" strokeDasharray="2 4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <motion.path d="M2 12 C 30 -4, 70 28, 98 12" stroke="#0f0f0f" strokeWidth="1.75" strokeLinecap="round" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0, opacity: 0 }} animate={going ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }} transition={{ duration: 0.45, ease }} />
      </svg>
      <span className={`rounded-[8px] border-[1.5px] px-2.5 py-[2.5px] font-medium transition-colors duration-300 ${going ? 'border-ink bg-ink text-white' : `border-dashed ${closed ? 'border-[#a8a8a8] text-soft' : 'border-ink'}`}`}>{stageById[to].name}</span>
    </div>
  )
}

const Head = ({ job, onOpen }) => (
  <div className="flex min-w-0 items-center gap-3">
    <Avatar name={job.company} className="size-9 rounded-[10px] text-[14px]" />
    <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left"><span className="block truncate text-[14px] leading-5 font-medium">{job.company}</span><span title={job.title} className="block truncate text-[13px] leading-[18px] text-mute">{job.title}</span></button>
  </div>
)
const Quote = ({ children, note }) => <div className="min-w-0 border-l-2 border-ink/70 pl-3"><p className="line-clamp-2 text-[13px] leading-[18px] text-pretty" title={typeof children === 'string' ? children : undefined}>{children}</p><p className="mt-px flex min-w-0 items-center gap-2 text-[13px] leading-[18px] text-mute">{note}</p></div>
const Tag = ({ icon, tone = 'bg-ink/[0.09]', children }) => <span className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-[13px] leading-[18px] font-medium whitespace-nowrap ${tone}`}><Icon path={icon} className="size-3.5" />{children}</span>

/* Who, what the agent would do, and why, in one line; the answer stands at the end of it. */
const Ask = ({ job, onOpen, what, why, children }) => (
  <div className="grid gap-x-6 gap-y-3 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center xl:grid-cols-[13rem_15rem_minmax(0,1fr)_auto]">
    <Head job={job} onOpen={onOpen} />
    <div className="min-w-0 max-xl:col-start-1">{what}</div>
    <div className="min-w-0 max-xl:col-start-1">{why}</div>
    <div className="flex gap-2 max-sm:*:first:flex-1 sm:max-xl:col-start-2 sm:max-xl:row-span-3 sm:max-xl:row-start-1 sm:max-xl:flex-col xl:justify-self-end">{children}</div>
  </div>
)

/* A question about the stage, with the words of the email it comes from. */
export function MoveAsk({ job, onOpen, bare = false }) {
  const { answerNews } = useApp()
  const [going, setGoing] = useState(false)
  const { to, summary, at, email_id: id } = job.suggestion
  const email = job.emails.find((e) => e.id === id)
  const say = async (answer) => {
    // The line is drawn first, so the user sees what they have decided.
    if (answer) { setGoing(true); await new Promise((done) => setTimeout(done, 520)) }
    answerNews(job.id, answer)
  }
  const from = <><span className="truncate">{email?.sender ?? 'Email'}, <time dateTime={at} title={new Date(at).toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'short' })}>{when(at)}</time></span>{email?.url && <a href={email.url} target="_blank" rel="noopener noreferrer" aria-label="Open in Gmail" title="Open in Gmail" className="shrink-0 p-0.5"><GmailMark className="h-2.5 w-3.5" /></a>}</>
  const answers = <><button key="yes" type="button" disabled={going} onClick={() => say(true)} className={yes}><Icon path={icons.check} className="size-3.5 [stroke-width:2.4]" />Yes, move it</button><button key="no" type="button" disabled={going} onClick={() => say(false)} className={no}>No</button></>
  if (!bare) return <Ask job={job} onOpen={onOpen} what={<Path from={job.status} to={to} going={going} />} why={<Quote note={from}>{summary}</Quote>}>{answers}</Ask>
  return (
    <>
      <Path from={job.status} to={to} going={going} />
      <figure className="mt-3.5 border-l-2 border-ink/70 pl-3"><blockquote className="text-[14px] leading-[21px] text-pretty">{summary}</blockquote><figcaption className="mt-0.5 flex min-w-0 items-center gap-2 text-[13px] leading-[19px] text-mute">{from}</figcaption></figure>
      <div className="mt-4 flex gap-2">{answers}</div>
    </>
  )
}

function SendAsk({ job, onOpen }) {
  const [, openDesk] = useDesk()
  const { application } = job
  return (
    <Ask job={job} onOpen={onOpen} what={<div className="flex gap-1.5"><Tag icon={icons.file}>CV</Tag><Tag icon={icons.mail}>Email</Tag></div>} why={<Quote note={<span className="truncate">To {application.to_address}</span>}>{application.subject}</Quote>}>
      <button type="button" onClick={() => openDesk(job.id)} className={yes}>{application.ready ? 'Check and send' : 'Go on'}</button>
    </Ask>
  )
}

function AgainAsk({ job, onOpen }) {
  const { remindLater } = useApp()
  const days = quietDays(job)
  const written = job.papersBy.follow
  return (
    <Ask job={job} onOpen={onOpen} what={<div><Tag icon={icons.bell} tone="bg-amber-tint text-amber">{count(days, 'day')} without a word</Tag></div>} why={<Quote note={`Last sign ${when(job.follow_up.since)}`}>{written ? 'Your message is written' : 'Ask how it goes on?'}</Quote>}>
      <button type="button" onClick={onOpen} className={yes}>{!written && <Icon path={icons.pen} className="size-3.5" />}{written ? 'Read and copy' : 'Write to them'}</button><button type="button" onClick={() => remindLater(job.id, 7)} className={no}>In a week</button>
    </Ask>
  )
}

// A phone has room for one question above the columns.
const first = matchMedia('(min-width: 640px)').matches ? 2 : 1
/* What the agent asks, one line each, above the columns. What the user has answered leaves it. */
export default function Yes({ jobs, onOpen }) {
  const [all, setAll] = useState(false)
  const asks = asksOf(jobs)
  const shown = all ? asks : asks.slice(0, first)
  return (
    <section aria-label="Waits for your yes" className={asks.length ? 'shrink-0 border-t lg:max-h-[45%] lg:overflow-y-auto border-line px-4 lg:px-5' : 'hidden'}>
      <h2 className="sr-only">Waits for your yes</h2>
      <ul className="divide-y divide-line">
        <AnimatePresence initial={false}>
          {shown.map(({ key, kind, job }) => (
            <motion.li key={key} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} className="overflow-hidden">
              {kind === 'move' ? <MoveAsk job={job} onOpen={() => onOpen(job.id)} /> : kind === 'send' ? <SendAsk job={job} onOpen={() => onOpen(job.id)} /> : <AgainAsk job={job} onOpen={() => onOpen(job.id)} />}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {asks.length > first && <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="flex h-9 w-full items-center gap-1.5 border-t border-line text-[13px] font-medium text-soft hover:text-ink">{all ? 'Show less' : `${asks.length - first} more`}<Icon path={icons.down} className={`size-3.5 transition-transform ${all ? 'rotate-180' : ''}`} /></button>}
    </section>
  )
}
