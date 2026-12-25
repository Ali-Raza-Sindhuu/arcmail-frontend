import { useEffect, useRef, useState } from 'react'
import { dayOf, daysUntil } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import { Body } from '../app/Reader.jsx'
import { GmailMark } from '../ui.jsx'

const day = (date) => ({ 0: 'Today', [-1]: 'Yesterday' })[daysUntil(date)] ?? dayOf(date)

/* Everything that has happened with a job: the emails as they came, and what the user did. */
export function Story({ story }) {
  return (
    <section className="mt-8">
      <h3 className="text-[15px] font-normal tracking-[-0.015em]">What has happened</h3>
      <ol className="mt-3">
        {story.map(({ key, at, text, email }, i) => (
          <li key={key} className="relative flex gap-4 pb-6 last:pb-0">
            {i < story.length - 1 && <span aria-hidden="true" className="absolute top-5 -bottom-1 left-[5px] w-px bg-edge" />}
            <span aria-hidden="true" className={`relative mt-1.5 size-[11px] shrink-0 border-2 ${email ? 'rounded-[4px] border-ink bg-ink' : 'rounded-full border-[#a8a8a8] bg-paper'}`} />
            <div className="min-w-0 flex-1 text-[14px] leading-[21px]">
              <p className="flex justify-between gap-3 text-[13px] text-mute"><span className="truncate">{email ? email.sender : 'You'}</span><time dateTime={at.toISOString()} title={at.toLocaleString('en-GB')} className="shrink-0">{day(at)}</time></p>
              {!email ? <p>{text}</p> : (
                <>
                  <p className="font-medium break-words">{email.subject}</p>
                  <Body email={{ ...email, snippet: email.summary }} path={`/jobs/emails/${email.id}/text`} whole className="mt-0.5 !text-[14px] !leading-[21px]" />
                  {email.url && <a href={email.url} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex items-center gap-2 text-[13px] font-medium text-mute transition-colors hover:text-ink"><GmailMark className="h-2.5 w-3.5" />Open in Gmail</a>}
                </>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* The user's own words about a job. They are saved while typing. */
export function Notes({ job }) {
  const { noteJob } = useApp()
  const [text, setText] = useState(job.notes)
  const [state, setState] = useState('')
  const saved = useRef(job.notes)
  const save = useRef()
  save.current = async () => {
    if (text === saved.current) return
    saved.current = text
    await noteJob(job.id, text)
    setState('Saved')
  }
  useEffect(() => {
    const timer = setTimeout(() => save.current(), 900)
    return () => clearTimeout(timer)
  }, [text])
  useEffect(() => () => { save.current() }, [])
  return (
    <section className="mt-8">
      <div className="flex items-baseline justify-between"><label htmlFor="notes" className="text-[15px] font-medium tracking-[-0.015em]">Your notes</label><span role="status" className="text-[13px] text-mute">{state}</span></div>
      <textarea id="notes" maxLength={5000} value={text} onChange={(e) => { setText(e.target.value); setState('') }} placeholder="Names, questions for the interview, what you were told" className="mt-3 field-sizing-content block min-h-24 w-full resize-none rounded-[18px] border border-line bg-page/60 px-4 py-3 text-[14px] leading-6 outline-none transition-colors placeholder:text-mute hover:border-edge focus:border-ink focus:bg-paper max-lg:text-base" />
    </section>
  )
}
