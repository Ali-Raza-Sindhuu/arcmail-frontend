import { useEffect, useRef, useState } from 'react'
import { askedFor } from '../../lib/apply.js'
import { count, when } from '../../lib/inbox.js'
import { quietDays } from '../../lib/jobs.js'
import { useApp } from '../../lib/store.jsx'
import Popover, { Option } from '../app/Popover.jsx'
import { primary, quiet } from '../app/parts.jsx'
import { notify } from '../Toaster.jsx'
import { Icon, icons } from '../ui.jsx'
import CvPaper, { Lines } from './CvPaper.jsx'

export const papers = [
  { kind: 'letter', name: 'Cover letter', icon: icons.text, write: 'Write a cover letter', wishes: ['Shorter', 'More about my projects', 'Simpler words'] },
  { kind: 'note', name: 'To a recruiter', icon: icons.chat, write: 'Write a message', most: 300, wishes: ['Shorter', 'Ask for a short call', 'Ask who decides'] },
  { kind: 'talk', name: 'Interview', icon: icons.person, write: 'Get me ready' },
  { kind: 'cv', name: 'CV', icon: icons.file, write: 'Make a CV for this job', wishes: ['One page', 'My projects first', 'Shorter summary'] },
]
const follow = { kind: 'follow', name: 'Ask again', icon: icons.reply, write: 'Write it', wishes: ['Shorter', 'More formal', 'Ask for a date'] }
const tones = [['friendly', 'Friendly'], ['neutral', 'Neutral'], ['formal', 'Formal']]
const small = '!h-8 !gap-1.5 !px-3 !text-[13px]'

export async function copyText(text, title = 'Copied') {
  const done = await navigator.clipboard.writeText(text).then(() => true, () => false)
  notify(done ? { variant: 'success', title } : { variant: 'error', title: 'Your browser did not copy it', message: 'Please select the text and copy it yourself.' })
  return done
}

/* What the assistant should do differently: a tone, one of the usual wishes, or the user's own words. */
function Again({ paper, about, busy, onWish }) {
  const [own, setOwn] = useState('')
  const say = (wish, close) => { close(); setOwn(''); onWish({ wish }) }
  return (
    <Popover label="Write it again" look={`${quiet} ${small}`} align="right" button={<><Icon path={icons.refresh} className="size-3.5" />Again</>}>
      {(close) => (
        <div className={busy ? 'pointer-events-none opacity-40' : ''}>
          {about.wishes.map((w) => <Option key={w} onClick={() => say(w, close)}>{w}</Option>)}
          {about.kind !== 'cv' && <div className="mt-1 flex gap-1 border-t border-line px-1.5 pt-2 pb-1">{tones.map(([id, name]) => <button key={id} type="button" aria-pressed={paper.tone === id} onClick={() => { close(); onWish({ tone: id }) }} className={`h-8 flex-1 rounded-full text-[13px] ${paper.tone === id ? 'bg-ink font-medium text-white' : 'text-soft hover:bg-page'}`}>{name}</button>)}</div>}
          <form onSubmit={(e) => { e.preventDefault(); if (own.trim()) say(own.trim(), close) }} className="relative p-1.5">
            <input aria-label="Your own wish" value={own} maxLength={300} onChange={(e) => setOwn(e.target.value)} placeholder="Change something" className="h-10 w-full rounded-full border border-edge pr-11 pl-3.5 text-[14px] outline-none placeholder:text-mute focus:border-ink max-lg:text-base" />
            <button type="submit" aria-label="Write it again" disabled={!own.trim()} className="absolute top-[11px] right-[11px] grid size-[30px] place-items-center rounded-full bg-ink text-white disabled:opacity-25"><Icon path={icons.send} className="size-3.5" /></button>
          </form>
        </div>
      )}
    </Popover>
  )
}

function Writing({ widths = ['30%', '0%', '95%', '88%', '92%', '54%', '0%', '78%', '0%', '26%'] }) {
  return <div role="status" className="min-h-52 space-y-3 px-5 pt-5"><p className="text-[14px] leading-5 font-medium">I am writing</p><Lines widths={widths} /></div>
}

/* A text the user can change. It is saved while they type, and they copy it themselves. */
function Letter({ job, about, paper, busy }) {
  const { savePaper, compose } = useApp()
  const [text, setText] = useState(paper.text)
  const saved = useRef(paper.text)
  const save = useRef()
  save.current = () => {
    if (text === saved.current || !text.trim()) return
    saved.current = text
    return savePaper(job.id, about.kind, text)
  }
  // Another version has come. The answer to a save is no other version, and the user may have typed on meanwhile.
  useEffect(() => { if (paper.text !== saved.current.trim()) { saved.current = paper.text; setText(paper.text) } }, [paper.updated_at]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const timer = setTimeout(() => save.current(), 900); return () => clearTimeout(timer) }, [text])
  useEffect(() => () => { save.current() }, [])
  const long = about.most && text.length > about.most
  if (busy) return <Writing />
  return (
    <>
      <textarea aria-label={about.name} value={text} maxLength={6000} onChange={(e) => setText(e.target.value)} className="field-sizing-content block min-h-28 w-full resize-none bg-transparent px-5 pt-4 pb-3 text-[14px] leading-6 outline-none max-lg:text-base" />
      <div className="flex flex-wrap items-center gap-2 border-t border-line px-3 py-2.5">
        <span className={`mr-auto pl-2 text-[13px] tabular-nums ${long ? 'flex items-center gap-1.5 font-medium text-red' : 'text-mute'}`}>{about.most ? <>{long && <Icon path={icons.alert} className="size-3.5" />}{text.length} of {about.most}</> : `${text.trim().split(/\s+/).length} words`}</span>
        <Again paper={paper} about={about} onWish={async (how) => { await save.current(); compose(job.id, about.kind, { tone: paper.tone, text, ...how }) }} />
        <button type="button" onClick={() => copyText(text)} className={`${primary} ${small}`}><Icon path={icons.copy} className="size-3.5" />Copy</button>
      </div>
    </>
  )
}

/* The likely questions with the user's own best answer, what is missing, and what to ask them. Used for a call, too. */
export function Talk({ talk, small: short = false }) {
  const [open, setOpen] = useState(0)
  return (
    <div className="px-5 py-4 text-[14px] leading-[21px]">
      <ol className="divide-y divide-line">
        {talk.questions.map((q, i) => (
          <li key={q.question}>
            <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-start gap-3 py-2.5 text-left"><span className="w-4 shrink-0 text-mute tabular-nums">{i + 1}</span><span className="min-w-0 flex-1 text-pretty">{q.question}</span><Icon path={icons.down} className={`mt-1 size-3.5 shrink-0 text-mute transition-transform ${open === i ? 'rotate-180' : ''}`} /></button>
            {open === i && (
              <div className="space-y-2 pr-6 pb-4 pl-7">
                {q.line ? <p className="border-l-2 border-ink pl-3">{q.line}</p> : <p className="border-l-2 border-edge pl-3 text-mute">Your CV has no line for this. Think of a story before.</p>}
                <p className="text-soft">{q.tip}</p>
                {!short && <p className="text-[13px] leading-[19px] text-mute">Because the ad says: {q.about}</p>}
              </div>
            )}
          </li>
        ))}
      </ol>
      {talk.gaps.length > 0 && <div className="mt-3 border-t border-line pt-3"><h4 className="text-[13px] text-mute">If they ask about what you do not have</h4><ul className="mt-1.5 space-y-2.5">{talk.gaps.map((g) => <li key={g.need}><span className="font-medium">{g.need}</span><span className="block text-soft">“{g.say}”</span></li>)}</ul></div>}
      {talk.ask.length > 0 && <div className="mt-3 border-t border-line pt-3"><h4 className="text-[13px] text-mute">Ask them</h4><ul className="mt-1.5 space-y-1.5">{talk.ask.map((a) => <li key={a.question} title={`About: ${a.about}`} className="flex gap-2.5"><span aria-hidden="true" className="mt-[9px] size-1 shrink-0 rounded-full bg-ink" />{a.question}</li>)}</ul></div>}
    </div>
  )
}

function OwnCv({ job, paper }) {
  const { compose } = useApp()
  const { cv, name, missing } = paper.content
  return (
    <>
      <div className="max-h-[26rem] overflow-y-auto rounded-t-[15px] bg-page p-3"><CvPaper cv={cv} asked={askedFor(job.needs)} className="!px-6 !py-6" /></div>
      {missing.length > 0 && <p className="border-t border-line px-5 py-2.5 text-[13px] leading-[19px] text-mute">Not in your CV, so I left it out: {missing.join(', ')}</p>}
      <div className="flex flex-wrap items-center gap-2 border-t border-line px-3 py-2.5">
        <span className="mr-auto min-w-0 truncate pl-2 text-[13px] text-mute">{name}</span>
        <Again paper={paper} about={papers[3]} onWish={(how) => compose(job.id, 'cv', how)} />
        <a href={`/api/jobs/${job.id}/papers/cv/file`} target="_blank" rel="noopener noreferrer" className={`${primary} ${small}`}><Icon path={icons.open} className="size-3.5" />PDF</a>
      </div>
    </>
  )
}

function Empty({ about, disabled, onWrite }) {
  return <div className="grid place-items-center px-5 py-7"><button type="button" disabled={disabled} onClick={onWrite} className={quiet}><Icon path={icons.pen} />{about.write}</button></div>
}

/* What the assistant can write for this job. Every fact about the user comes from their CV, and nothing is sent from here. */
export default function Assistant({ job, first = 'letter' }) {
  const { user, profile, composing, compose } = useApp()
  const [kind, setKind] = useState(() => papers.find((p) => p.kind === first && !job.papersBy[p.kind])?.kind ?? papers.find((p) => job.papersBy[p.kind])?.kind ?? first)
  const about = papers.find((p) => p.kind === kind)
  const paper = job.papersBy[kind]
  const busy = Boolean(composing[`${job.id} ${kind}`])
  const known = Boolean(profile || user.drive)
  return (
    <section aria-label="Assistant" className="mt-6">
      <div role="group" aria-label="What should I write?" className="flex gap-1 overflow-x-auto">
        {papers.map((p) => {
          const on = kind === p.kind
          return <button key={p.kind} type="button" aria-pressed={on} onClick={() => setKind(p.kind)} className={`flex h-9 shrink-0 items-center gap-1.5 rounded-t-[12px] border border-b-0 px-3.5 text-[13px] transition-colors ${on ? 'relative z-10 -mb-px border-line bg-paper font-medium' : 'border-transparent text-mute hover:text-ink'}`}><Icon path={p.icon} className={`size-3.5 ${composing[`${job.id} ${p.kind}`] ? 'animate-pulse' : ''}`} />{p.name}{job.papersBy[p.kind] && <span title="Written" className="size-1.5 rounded-full bg-ink"><span className="sr-only">written</span></span>}</button>
        })}
      </div>
      <div className={`rounded-[16px] border border-line bg-paper focus-within:border-[#8a8a8a] ${kind === 'letter' ? 'rounded-tl-none' : ''}`}>
        {busy ? <Writing widths={kind === 'talk' ? ['82%', '64%', '0%', '76%', '58%', '0%', '88%', '49%'] : undefined} />
          : !paper ? known ? <Empty about={about} onWrite={() => compose(job.id, kind)} /> : <p className="px-5 py-7 text-center text-[14px] leading-[21px] text-mute">I need your CV or your profile first.</p>
          : kind === 'talk' ? <><Talk talk={paper.content} /><div className="flex items-center justify-between border-t border-line px-3 py-2.5"><span className="pl-2 text-[13px] text-mute">{when(paper.updated_at)}</span><button type="button" onClick={() => compose(job.id, 'talk')} className={`${quiet} ${small}`}><Icon path={icons.refresh} className="size-3.5" />Other questions</button></div></>
          : kind === 'cv' ? <OwnCv job={job} paper={paper} />
          : <Letter key={kind} job={job} about={about} paper={paper} />}
      </div>
    </section>
  )
}

/* When the agent will remind the user, if they do not answer. */
export function Reminder({ job, onAsk }) {
  const { follow_up: quietSince } = job
  if (!quietSince) return null
  if (quietSince.enough) return <p className="mt-3 flex items-center gap-2 text-[13px] leading-[19px] text-mute"><Icon path={icons.clock} className="size-3.5" />You asked {quietSince.asked} times. You may let it go.</p>
  return <p className="mt-3 flex flex-wrap items-center gap-x-2 text-[13px] leading-[19px] text-mute"><Icon path={icons.bell} className="size-3.5" />I remind you {quietSince.dueAt.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}{job.contact && ` to ask ${job.contact}`}<button type="button" onClick={onAsk} className="font-medium text-ink underline decoration-edge underline-offset-4 hover:decoration-ink">Ask now</button></p>
}

/* They are silent. The user writes to them, or waits a bit longer. */
export function FollowUp({ job }) {
  const { composing, compose, askedAgain, remindLater } = useApp()
  const { follow_up: quietSince } = job
  const paper = job.papersBy.follow
  const busy = Boolean(composing[`${job.id} follow`])
  const days = quietDays(job)
  return (
    <section aria-label="What to do now" className="mt-5 rounded-[16px] bg-page p-4">
      <p className="flex items-center gap-2.5 text-[16px] leading-6 font-medium"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-amber-tint text-amber"><Icon path={icons.bell} className="size-4" /></span>{count(days, 'day')} without a word</p>
      {quietSince.asked > 0 && <p className="mt-1 text-[13px] leading-[19px] text-mute">You asked {quietSince.asked === 1 ? 'once' : `${quietSince.asked} times`}</p>}
      {(busy || paper) && <div className="mt-3 rounded-[14px] border border-line bg-paper focus-within:border-[#8a8a8a]">{busy ? <Writing widths={['30%', '0%', '94%', '71%', '0%', '58%']} /> : <Letter job={job} about={follow} paper={paper} />}</div>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {!busy && !paper && <button type="button" onClick={() => compose(job.id, 'follow')} className={primary}><Icon path={icons.pen} />Write to them</button>}
        <button type="button" onClick={() => askedAgain(job.id)} className={quiet}><Icon path={icons.check} />I asked them</button>
        <Popover label="Remind me later" look={quiet} button={<><Icon path={icons.clock} />Later</>}>{(close) => [[3, 'In 3 days'], [7, 'In a week'], [14, 'In 2 weeks']].map(([n, name]) => <Option key={n} onClick={() => { close(); remindLater(job.id, n) }}>{name}</Option>)}</Popover>
      </div>
    </section>
  )
}
