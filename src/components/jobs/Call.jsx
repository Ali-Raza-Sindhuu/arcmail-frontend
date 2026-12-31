import { useEffect, useMemo, useRef, useState } from 'react'
import { dayOf, dueWhen, timeOf } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import Avatar from '../app/Avatar.jsx'
import { quiet } from '../app/parts.jsx'
import { Icon, icons } from '../ui.jsx'
import { Talk } from './Assistant.jsx'
import { Notes } from './Story.jsx'
import { Lines } from './CvPaper.jsx'

const long = (text) => new Date(text).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
/* Everybody who has a name in a job: the company, the contact, and who wrote the emails. */
const peopleOf = (job) => [...new Set([job.contact, ...job.emails.map((e) => e.sender)].filter(Boolean))]
const wordsOf = (job) => `${job.company} ${job.role ?? ''} ${peopleOf(job).join(' ')} ${job.emails.map((e) => e.sender_email ?? '').join(' ')}`.toLowerCase()
const rank = { interview: 0, offer: 1, in_review: 2, applied: 3, saved: 4, found: 5, rejected: 6, passed: 7 }

function Column({ name, children }) {
  return <section className="min-w-0"><h3 className="border-b border-line pb-2 text-[13px] leading-[18px] text-mute">{name}</h3>{children}</section>
}

/* How long they have been talking. It starts when the job is opened. */
function Timer() {
  const [start] = useState(() => Date.now())
  const [now, setNow] = useState(start)
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer) }, [])
  const s = Math.floor((now - start) / 1000)
  return <span title={`Since ${timeOf(new Date(start))}`} className="flex items-center gap-2 text-[14px] text-soft tabular-nums"><span aria-hidden="true" className="size-2 rounded-full bg-ink motion-safe:animate-pulse" />{Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}</span>
}

/* Everything for one call on one screen: where it stands, what to say, what to ask, and a place to write. */
function Card({ job, onBack }) {
  const { composing, compose, profile, user } = useApp()
  const talk = job.papersBy.talk?.content
  const busy = Boolean(composing[`${job.id} talk`])
  // What has a story behind it can be told. A bare skill is only named.
  const met = job.needs.filter((n) => n.fit === 'yes' && n.proof)
  const strong = met.filter((n) => n.proof.length > 40)
  const named = [...new Set(met.filter((n) => n.proof.length <= 40).map((n) => n.need))]
  const weak = job.needs.filter((n) => n.fit === 'no' && n.kind !== 'nice')
  const people = peopleOf(job)
  const facts = [['Pay', job.salary], ['Place', job.location], ['Their 9 to 5', job.reach?.hours && `${job.reach.hours.start} to ${job.reach.hours.end} for you`], ['Next', job.next_step && !job.step_done_at && `${job.next_step}${job.deadline ? `, ${dueWhen(job.deadline)}` : ''}`], ['Experience', job.post?.years]].filter(([, v]) => v)
  const line = job.applied_at ? `You applied on ${long(job.applied_at)}` : job.status === 'saved' ? 'You have not applied yet' : `Stage: ${job.stage.name}`
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 py-5 pr-[4.25rem] pl-6">
        <button type="button" onClick={onBack} aria-label="Somebody else" title="Somebody else" className="-ml-2 grid size-9 place-items-center rounded-full text-mute hover:bg-page hover:text-ink"><Icon path={icons.back} /></button>
        <Avatar name={job.company} className="size-12 rounded-[14px] text-[18px] max-sm:hidden" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[24px] leading-7 font-normal tracking-[-0.035em]">{job.company}</h2>
          <p className="truncate text-[14px] leading-5 text-soft">{job.title}{people.length > 0 && <span className="text-mute">, {people.slice(0, 2).join(' and ')}</span>}</p>
        </div>
        <span className={`rounded-[8px] px-2.5 py-1 text-[13px] max-sm:hidden leading-[18px] font-medium ${job.stage.tone}`}>{job.stage.name}</span>
        <Timer />
      </header>
      <div className="grid min-h-0 flex-1 gap-x-8 gap-y-6 overflow-y-auto px-6 pt-1 pb-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.3fr)_minmax(0,1fr)]">
        <Column name="Where it stands">
          <p className="mt-3 text-[18px] leading-6 tracking-[-0.02em] text-balance">{line}</p>
          {facts.length > 0 && <dl className="mt-3 space-y-1.5 text-[14px] leading-5">{facts.map(([name, v]) => <div key={name} className="flex gap-3"><dt className="w-20 shrink-0 text-mute">{name}</dt><dd className="min-w-0 tabular-nums">{v}</dd></div>)}</dl>}
          <ol className="mt-4 border-t border-line pt-1">
            {job.story.slice(0, 6).map(({ key, at, text, email }) => (
              <li key={key} className="flex gap-3 py-1.5 text-[13px] leading-[19px]"><time dateTime={at.toISOString()} title={at.toLocaleString('en-GB')} className="w-12 shrink-0 text-mute tabular-nums">{dayOf(at)}</time><span className="min-w-0 text-soft">{email ? <><span className="text-ink">{email.sender}:</span> {email.summary}</> : text}</span></li>
            ))}
          </ol>
        </Column>
        <Column name="Say">
          {strong.length > 0 && <ul className="mt-1 divide-y divide-line">{strong.slice(0, 5).map((n) => <li key={n.need} className="py-2.5 text-[15px] leading-[22px]">{n.proof}<span className="block text-[13px] leading-[19px] text-mute">They ask for {n.need}</span></li>)}</ul>}
          {named.length > 0 && <ul aria-label="You know" className={`flex flex-wrap gap-1.5 py-3 text-[13px] leading-[18px] ${strong.length ? 'border-t border-line' : ''}`}>{named.map((n) => <li key={n} className="flex items-center gap-1.5 rounded-[8px] bg-ink/[0.09] px-2 py-1 font-medium"><Icon path={icons.check} className="size-3 [stroke-width:2.4]" />{n}</li>)}</ul>}
          {weak.length > 0 && <ul aria-label="Not in your profile" title="Not in your profile, so be honest" className="flex flex-wrap gap-1.5 pb-3 text-[13px] leading-[18px]">{weak.map((n) => <li key={n.need} className="rounded-[8px] border border-dashed border-[#a8a8a8] px-2 py-[3px] text-mute">{n.need}</li>)}</ul>}
          {talk ? <div className={`-mx-5 ${met.length ? 'border-t border-line' : ''}`}><Talk talk={{ ...talk, ask: [] }} small /></div>
            : busy ? <div role="status" className="space-y-3 pt-4"><p className="text-[14px]">I am looking for what they will ask</p><Lines widths={['82%', '64%', '76%', '58%']} /></div>
            : (profile || user.drive) && !job.warning && <button type="button" onClick={() => compose(job.id, 'talk')} className={`${quiet} mt-3 !h-9 !text-[13px]`}><Icon path={icons.spark} />What will they ask?</button>}
        </Column>
        <Column name="Ask and write down">
          <ul className="mt-3 mb-4 space-y-2 text-[14px] leading-[21px]">
            {(talk?.ask.length ? talk.ask.map((a) => a.question) : [!job.salary && 'What do you pay for this job?', job.post && 'May I work from Pakistan, and with what kind of contract?', !job.reach?.hours && 'Which hours should I be online?', 'What happens next, and by when?'].filter(Boolean)).map((q) => <li key={q} className="flex gap-2.5"><span aria-hidden="true" className="mt-[9px] size-1 shrink-0 rounded-full bg-ink" />{q}</li>)}
          </ul>
          <Notes job={job} />
        </Column>
      </div>
    </div>
  )
}

/* Somebody calls. Type two letters of the company or of the name, and everything about it is there. */
export default function Call({ id, onPick, onClose, onFind }) {
  const { jobs, finds, loadFinds } = useApp()
  const [query, setQuery] = useState('')
  const [at, setAt] = useState(0)
  const box = useRef(null)
  const job = jobs.find((j) => j.id === id)
  useEffect(() => { box.current.showModal(); if (!finds) loadFinds() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  // Whoever talks can write at once.
  // On a phone the keyboard would cover what they want to read.
  useEffect(() => { if (!job || matchMedia('(pointer: fine)').matches) box.current.querySelector(job ? 'textarea' : 'input')?.focus({ preventScroll: true }) }, [Boolean(job)]) // eslint-disable-line react-hooks/exhaustive-deps
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const hits = useMemo(() => jobs.filter((j) => words.every((w) => wordsOf(j).includes(w))).sort((a, b) => rank[a.status] - rank[b.status] || b.last - a.last).slice(0, 7), [jobs, query]) // eslint-disable-line react-hooks/exhaustive-deps
  const open = words.length ? (finds?.posts ?? []).filter((f) => !f.job_id && words.every((w) => f.company.toLowerCase().includes(w))).slice(0, 5) : []
  const press = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setAt((now) => Math.max(0, Math.min(hits.length - 1, now + (e.key === 'ArrowDown' ? 1 : -1)))) }
    if (e.key === 'Enter' && hits[at]) { e.preventDefault(); onPick(hits[at].id) }
  }
  return (
    <dialog ref={box} aria-label="Call" onClose={onClose} onClick={(e) => { if (e.target === box.current) box.current.close() }} className={`mx-auto mt-0 max-h-none w-full bg-transparent p-0 text-ink outline-none backdrop:bg-ink/30 sm:p-4 ${job ? 'h-svh max-w-[88rem] lg:mt-[3svh] lg:h-[94svh]' : 'h-svh max-w-[44rem] sm:mt-[8svh] sm:h-auto'}`}>
      <div className={`relative flex h-full flex-col overflow-hidden bg-paper shadow-sheet sm:rounded-[1.6rem] ${job ? '' : 'sm:h-auto sm:max-h-[84svh]'}`}>
        {job ? <Card key={job.id} job={job} onBack={() => onPick(null)} /> : (
          <>
            <label className="flex shrink-0 items-center gap-4 px-6 pt-5 pb-4"><Icon path={icons.phone} className="size-6 shrink-0 text-mute" /><span className="sr-only">Who is calling?</span><input value={query} onChange={(e) => { setQuery(e.target.value); setAt(0) }} onKeyDown={press} placeholder="Who is calling?" className="h-12 min-w-0 flex-1 bg-transparent pr-10 text-[26px] tracking-[-0.03em] outline-none placeholder:text-[#8a8a8a]" /></label>
            <div className="min-h-0 flex-1 overflow-y-auto border-t border-line p-2 pb-3 sm:flex-initial">
              <ul>
                {hits.map((j, i) => (
                  <li key={j.id}><button type="button" aria-current={i === at} onPointerMove={() => setAt(i)} onClick={() => onPick(j.id)} className={`flex w-full items-center gap-3.5 rounded-[14px] px-4 py-2.5 text-left ${i === at ? 'bg-page' : ''}`}>
                    <Avatar name={j.company} className="size-10 rounded-[12px] text-[15px]" />
                    <span className="min-w-0 flex-1"><span className="block truncate text-[15px] leading-5 font-medium">{j.company}</span><span className="block truncate text-[13px] leading-[19px] text-mute">{j.title}{peopleOf(j)[0] && `, ${peopleOf(j)[0]}`}</span></span>
                    <span className="shrink-0 text-right text-[13px] leading-[19px] text-mute"><span className="block text-soft">{j.stage.name}</span>{dayOf(j.last)}</span>
                  </button></li>
                ))}
              </ul>
              {!hits.length && <p className="px-4 pt-4 pb-2 text-[14px] text-mute">{jobs.length ? 'You have nothing with them.' : 'You have no jobs yet.'}</p>}
              {open.length > 0 && (
                <div className="mt-2 border-t border-line pt-2">
                  <h3 className="px-4 py-1.5 text-[13px] text-mute">Open there now</h3>
                  {open.map((f) => <button key={f.id} type="button" onClick={() => onFind(f.id)} className="flex w-full items-center gap-3 rounded-[12px] px-4 py-2 text-left text-[14px] hover:bg-page"><span className="min-w-0 flex-1 truncate">{f.title}</span><span className="max-w-[45%] shrink-0 truncate text-[13px] text-mute">{f.place}</span></button>)}
                </div>
              )}
            </div>
          </>
        )}
        <button type="button" aria-label="Close" onClick={() => box.current.close()} className={`absolute right-4 grid size-9 place-items-center rounded-full text-mute hover:bg-page hover:text-ink ${job ? 'top-[1.65rem]' : 'top-[1.6rem]'}`}><Icon path={icons.close} /></button>
      </div>
    </dialog>
  )
}
