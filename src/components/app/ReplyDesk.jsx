import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { when } from '../../lib/inbox.js'
import { gapsIn, tellEvent, tones, wishes } from '../../lib/replies.js'
import { useApp } from '../../lib/store.jsx'
import Choice from '../Choice.jsx'
import { ease } from '../motion.jsx'
import { clearToasts, notify } from '../Toaster.jsx'
import { GmailMark, Icon, icons } from '../ui.jsx'
import { primary, quiet } from './parts.jsx'

const chip = 'h-8 shrink-0 rounded-full border border-edge bg-paper px-3 text-[13px] font-medium whitespace-nowrap transition-colors hover:border-ink disabled:pointer-events-none disabled:opacity-40'

/* The way of a reply, as on the overview: I write, the user decides, Gmail sends. The black ring shows where it stands. */
function Way({ reply, busy }) {
  const calm = useReducedMotion()
  const { status, history } = reply
  const at = status === 'sent' ? 3 : status === 'approved' || status === 'sending' || (busy && status === 'waiting' && busy === 'approve') ? 2 : 1
  const last = (...kinds) => { const event = history.findLast((h) => kinds.includes(h.did)); return event && when(event.at) }
  const byHand = !reply.canSend && status !== 'sent'
  const stops = [
    { name: 'I write', note: last('written', 'rewritten'), icon: <Icon path={icons.pen} /> },
    { name: status === 'rejected' ? 'You said no' : 'You decide', note: at > 1 ? last('approved') : status === 'rejected' ? last('rejected') : 'your turn', icon: <Icon path={icons.person} /> },
    { name: byHand ? 'You send' : 'Gmail sends', note: at === 3 ? last('sent', 'sent_by_you') : at === 2 ? (byHand ? 'your turn' : 'on its way') : 'after your yes', icon: <GmailMark className="h-3 w-4" /> },
  ]
  return (
    <ol aria-label="The way of this reply" className="grid grid-cols-3 text-center text-[13px] leading-[18px]">
      {stops.map((s, i) => {
        const here = at === i && status !== 'rejected'
        return (
          <li key={s.name} aria-current={here ? 'step' : undefined} className={`relative ${i > at ? 'text-mute' : ''}`}>
            {i > 0 && (
              <svg aria-hidden="true" viewBox="0 0 100 4" preserveAspectRatio="none" className="absolute top-[17px] right-[calc(50%+1.5rem)] left-[calc(-50%+1.5rem)] h-1 w-[calc(100%-3rem)] overflow-visible">
                <path d="M0 2H100" vectorEffect="non-scaling-stroke" strokeWidth="1.5" className={`transition-colors duration-500 ${i <= at ? 'stroke-ink' : 'stroke-edge'}`} />
              </svg>
            )}
            {here && i === 2 && !byHand && !calm && <motion.span aria-hidden="true" className="absolute top-[15px] size-2 rounded-full bg-ink" initial={{ left: '-32%' }} animate={{ left: '32%' }} transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }} />}
            <span className={`relative mx-auto grid size-9 place-items-center rounded-[11px] border bg-paper transition-shadow duration-500 ${here ? 'border-transparent ring-[1.5px] ring-ink' : i < at ? 'border-ink' : 'border-edge'}`}>{s.icon}</span>
            <span className="mt-1.5 block">{s.name}</span>
            <span className="block text-mute first-letter:uppercase">{s.note}</span>
          </li>
        )
      })}
    </ol>
  )
}

/* What the AI should do differently: a tone, one of the usual wishes, or the user's own words. */
function Wishes({ tone, busy, onTone, onWish, start }) {
  const [own, setOwn] = useState('')
  const ask = (e) => {
    e.preventDefault()
    if (own.trim()) onWish(own.trim())
    setOwn('')
  }
  return (
    <fieldset disabled={Boolean(busy)} className="min-w-0 space-y-2.5">
      <legend className="sr-only">How should it sound?</legend>
      <div className="flex flex-wrap items-center gap-2">
        <Choice label="Tone" options={tones} value={tone} onPick={onTone} className="!text-[13px] max-sm:w-full" />
        {!start && wishes.map(([name, wish]) => <button key={name} type="button" onClick={() => onWish(wish)} className={chip}>{name}</button>)}
      </div>
      <form onSubmit={start ? (e) => { e.preventDefault(); onWish(own.trim()) } : ask} className="relative">
        <label htmlFor="wish" className="sr-only">Your own wish</label>
        <input id="wish" value={own} maxLength={300} onChange={(e) => setOwn(e.target.value)} placeholder={start ? 'What should I say? You can leave this empty.' : 'Or tell me what to change'} className="h-11 w-full rounded-full border border-edge bg-paper pr-12 pl-4 text-[14px] outline-none placeholder:text-mute focus:border-ink max-lg:text-base" />
        <button type="submit" aria-label={start ? 'Write the reply' : 'Write it again'} disabled={!start && !own.trim()} className="absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full bg-ink text-white transition-opacity disabled:opacity-25"><Icon path={icons.send} /></button>
      </form>
    </fieldset>
  )
}

function Writing() {
  return (
    <div role="status" className="absolute inset-0 flex flex-col gap-3 bg-paper px-5 pt-5">
      <p className="text-[14px] leading-5 font-medium">I am writing</p>
      {['w-1/4', 'w-11/12', 'w-4/5', 'w-1/3'].map((width, i) => <motion.span key={width} aria-hidden="true" className={`h-2.5 origin-left rounded-full bg-well ${width}`} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.8, delay: i * 0.35, ease }} />)}
    </div>
  )
}

/* The paper the user works on. What they type is saved by itself. */
function Paper({ reply, busy }) {
  const { writeReply, saveReply, decide } = useApp()
  const [text, setText] = useState(reply.text)
  const [asked, setAsked] = useState(null)
  const field = useRef(null)
  const saved = useRef(reply.text)
  const newest = useRef(text)
  newest.current = text
  const gaps = gapsIn(text)

  const save = () => {
    if (newest.current === saved.current || !newest.current.trim()) return
    saved.current = newest.current
    saveReply(reply.id, newest.current)
  }
  const saveNow = useRef(save)
  saveNow.current = save
  useEffect(() => {
    const timer = setTimeout(() => saveNow.current(), 900)
    return () => clearTimeout(timer)
  }, [text])
  useEffect(() => () => saveNow.current(), [])
  useEffect(() => { if (!gaps.length) clearToasts('gap') }, [gaps.length])

  // The text goes along with every decision, so it does not have to be saved on its own.
  const settle = () => { saved.current = text }
  const again = (tone, wish) => { settle(); setAsked(tone); writeReply(reply.email, { text, tone, wish }) }
  const fill = (gap) => {
    field.current.focus()
    field.current.setSelectionRange(gap.at, gap.at + gap.text.length)
  }
  const approve = () => {
    if (gaps.length) {
      fill(gaps[0])
      return notify({ id: 'gap', variant: 'warning', title: 'There is still a gap', message: `Please replace ${gaps[0].text} or delete it.` })
    }
    settle()
    decide(reply, 'approve', text)
  }
  const label = reply.canSend ? 'Approve and send' : reply.fromGmail ? 'Approve and copy' : 'Approve'
  const note = reply.canSend ? `It goes to ${reply.to_address} when you press the button, not before.`
    : reply.fromGmail ? 'I copy it for you. You paste it in Gmail and send it.' : 'This is a sample, so nothing is sent.'

  return (
    <>
      <div className="mt-6 overflow-hidden rounded-[18px] border border-line bg-paper shadow-[0_10px_30px_-18px_rgb(15_15_15/0.35)] transition-colors focus-within:border-[#8a8a8a]">
        <p className="flex min-w-0 gap-2 border-b border-line px-5 py-3 text-[13px] leading-[18px]"><span className="text-mute">To</span><span className="shrink-0 font-medium">{reply.to_name}</span><span className="truncate text-mute">{reply.to_address}</span></p>
        <div className="relative">
          <label htmlFor="reply" className="sr-only">Your reply</label>
          <textarea ref={field} id="reply" value={text} disabled={Boolean(busy)} onChange={(e) => setText(e.target.value)} onBlur={save} className="field-sizing-content block min-h-44 w-full resize-none bg-transparent px-5 py-4 text-[14px] leading-6 outline-none disabled:text-mute max-lg:text-base" />
          {busy === 'write' && <Writing />}
        </div>
        {gaps.length > 0 && !busy && (
          <p className="flex flex-wrap items-center gap-2 border-t border-line bg-well/60 px-5 py-2.5 text-[13px] leading-[18px] text-ink">
            Only you know this:{gaps.map((gap) => <button key={gap.at} type="button" onClick={() => fill(gap)} className="rounded-[7px] bg-paper px-2 py-1 font-medium underline-offset-2 hover:underline">{gap.text.slice(1, -1)}</button>)}
          </p>
        )}
        <div className="border-t border-line bg-page/60 p-3"><Wishes tone={busy === 'write' ? asked ?? reply.tone : reply.tone} busy={busy} onTone={(tone) => tone !== reply.tone && again(tone)} onWish={(wish) => again(reply.tone, wish)} /></div>
      </div>
      {reply.error && <p role="alert" className="mt-4 flex gap-3 rounded-[16px] bg-well p-4 text-[14px] leading-[21px] text-ink"><Icon path={icons.alert} className="mt-0.5 size-[18px]" />{reply.error}</p>}
      <div className="mt-4 flex flex-wrap items-center justify-end gap-x-4 gap-y-3">
        <p className="min-w-0 flex-1 basis-52 text-[13px] leading-[18px] text-pretty text-mute">{note}</p>
        <div className="flex gap-2">
          <button type="button" disabled={Boolean(busy)} onClick={() => { settle(); decide(reply, 'reject', text) }} className={quiet}>Throw away</button>
          <button type="button" disabled={Boolean(busy) || !text.trim()} onClick={approve} className={primary}><Icon path={reply.canSend ? icons.send : reply.fromGmail ? icons.copy : icons.check} />{label}</button>
        </div>
      </div>
    </>
  )
}

/* A reply that was decided. It can be read, and most of the time taken back. */
function Decided({ reply, busy }) {
  const { writeReply, decide } = useApp()
  const { status, stuck, email } = reply
  const copy = () => navigator.clipboard.writeText(reply.text).then(() => notify({ variant: 'success', title: 'Reply copied' }), () => notify({ variant: 'error', title: 'The reply was not copied', message: 'Please select the text and copy it yourself.' }))
  return (
    <>
      <p className={`mt-6 rounded-[18px] border border-line px-5 py-4 text-[14px] leading-6 break-words whitespace-pre-line ${status === 'rejected' ? 'text-mute' : ''}`}>{reply.text}</p>
      {stuck && <p role="alert" className="mt-4 rounded-[16px] bg-well p-4 text-[14px] leading-[21px] text-ink">I was interrupted while Gmail was sending this. Look in your Sent folder first. If it is not there, put it back on your desk.</p>}
      {status === 'approved' && reply.fromGmail && <p className="mt-4 text-[14px] leading-[21px] text-pretty text-soft">Paste it in Gmail and send it. I close the task when I see your answer there.</p>}
      {(status === 'approved' || status === 'rejected' || stuck) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {status === 'approved' && email?.url && <a href={email.url} target="_blank" rel="noopener noreferrer" className={primary}><Icon path={icons.open} />Open Gmail</a>}
          {status === 'approved' && reply.fromGmail && <button type="button" onClick={copy} className={quiet}><Icon path={icons.copy} />Copy again</button>}
          {email && <button type="button" disabled={Boolean(busy)} onClick={() => decide(reply, 'reopen')} className={quiet}>{status === 'approved' ? 'Change it' : 'Put it back on my desk'}</button>}
          {email && status === 'rejected' && <button type="button" disabled={Boolean(busy)} onClick={() => writeReply(email, { text: reply.text, tone: reply.tone, wish: 'Write a new and different reply.' })} className={quiet}><Icon path={icons.pen} />{busy === 'write' ? 'I am writing' : 'Write a new one'}</button>}
        </div>
      )}
    </>
  )
}

/* No reply yet. The user can say what it should be about. */
function Blank({ email, busy }) {
  const { writeReply, user } = useApp()
  const [tone, setTone] = useState(user.preferences.tone)
  return (
    <div className="relative overflow-hidden rounded-[18px] border border-dashed border-edge p-4">
      <p className="mb-3 text-[14px] leading-5 font-medium">I have not written a reply yet</p>
      <Wishes start tone={tone} onTone={setTone} busy={busy} onWish={(wish) => writeReply(email, { tone, wish })} />
      {busy && <Writing />}
    </div>
  )
}

export function History({ reply }) {
  return (
    <section className="mt-8 border-t border-line pt-5">
      <h3 className="text-[15px] font-normal tracking-[-0.015em]">How this reply came about</h3>
      <ol className="mt-3">
        {reply.history.map((event, i) => (
          <li key={event.at} className="relative flex gap-3.5 pb-3.5 text-[14px] leading-5 last:pb-0">
            {i < reply.history.length - 1 && <span aria-hidden="true" className="absolute top-3.5 bottom-0 left-[4px] w-px bg-edge" />}
            <span aria-hidden="true" className="relative mt-1.5 size-[9px] shrink-0 rounded-full border-2 border-[#8a8a8a] bg-paper" />
            <span className="min-w-0 flex-1 text-pretty text-soft">{tellEvent(event)}</span>
            <time dateTime={event.at} className="shrink-0 text-[13px] text-mute">{when(event.at)}</time>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* One reply from the first word to Sent. It stands beside the email in the list and on the page of all replies. */
export default function ReplyDesk({ email, reply }) {
  const { writing } = useApp()
  const busy = (email && writing[email.id]) ?? null
  if (!reply) return <Blank email={email} busy={busy} />
  const versions = reply.history.filter((h) => h.did === 'written' || h.did === 'rewritten' || h.did === 'reopened' || h.did === 'failed').length
  return (
    <>
      <Way reply={reply} busy={busy} />
      {reply.status === 'waiting' ? <Paper key={`${reply.id}-${versions}`} reply={reply} busy={busy} /> : <Decided reply={reply} busy={busy} />}
    </>
  )
}
