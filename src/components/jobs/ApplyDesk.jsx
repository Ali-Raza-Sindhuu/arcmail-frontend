import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { applyWishes, askedFor, composeLink, cvReady, isAddress } from '../../lib/apply.js'
import { when } from '../../lib/inbox.js'
import { gapsIn } from '../../lib/replies.js'
import { useApp } from '../../lib/store.jsx'
import Avatar from '../app/Avatar.jsx'
import { History, Wishes } from '../app/ReplyDesk.jsx'
import Steps from '../app/Steps.jsx'
import { primary, quiet } from '../app/parts.jsx'
import Choice from '../Choice.jsx'
import { ease } from '../motion.jsx'
import Toaster, { clearToasts, notify } from '../Toaster.jsx'
import { DriveMark, GmailMark, Icon, icons } from '../ui.jsx'
import CvPaper, { BlankCv, Lines } from './CvPaper.jsx'

const cvFile = (job) => `/api/jobs/${job.id}/application/cv`
const letter = 'overflow-hidden rounded-[18px] border border-line bg-paper'
const rise = { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, ease } }

/* CV, email, the yes of the user, and off it goes. */
function Way({ job, doing }) {
  const { user } = useApp()
  const { application } = job
  const at = !application ? (doing === 'write' ? 1 : 0) : application.done ? 4 : application.status !== 'waiting' && application.status !== 'rejected' ? 3 : doing === 'approve' ? 3 : doing === 'cv' ? 0 : doing === 'write' ? 1 : 2
  const sent = application?.status === 'sent'
  const byHand = sent ? application.history.at(-1).did === 'sent_by_you' : Boolean(user.gmail) && !user.gmail.can_send
  const stops = [
    { name: 'CV', icon: <Icon path={icons.file} /> }, { name: 'Email', icon: <Icon path={icons.pen} /> },
    { name: 'Your yes', icon: <Icon path={icons.person} /> }, { name: `${byHand ? 'You' : 'Gmail'} ${sent ? 'sent it' : byHand ? 'send' : 'sends'}`, icon: <GmailMark className="h-3 w-4" /> },
  ]
  return <Steps label="The way of this application" stops={stops} at={at} flying={!byHand} halted={application?.status === 'rejected'} />
}

/* The CV that goes with the email. A click opens the real file. */
function Attached({ job }) {
  return (
    <a href={cvFile(job)} target="_blank" rel="noopener noreferrer" title="Open the PDF" className="mx-5 mb-4 inline-flex max-w-[calc(100%-2.5rem)] items-center gap-2.5 rounded-[12px] border border-line bg-page/60 py-2 pr-3.5 pl-2.5 text-[13px] leading-[18px] font-medium transition-colors hover:border-ink">
      <Icon path={icons.file} className="size-[18px] text-soft" /><span className="truncate">{job.application.cv_name}</span>
    </a>
  )
}

const Line = ({ name, bad, children }) => (
  <label className={`flex items-center gap-3 border-b px-5 text-[14px] transition-colors ${bad ? 'border-red bg-red-tint' : 'border-line'}`}><span className="w-14 shrink-0 text-[13px] text-mute">{name}</span>{children}</label>
)
const input = 'h-11 min-w-0 flex-1 bg-transparent outline-none placeholder:text-mute disabled:text-mute max-lg:text-base'

/* The email while the user works on it. What they type is saved by itself. */
function Email({ job, busy, bind }) {
  const { saveApplication, changeApplication } = useApp()
  const { application } = job
  const start = { to_address: application.to_address ?? '', subject: application.subject, text: application.text }
  const [now, setNow] = useState(start)
  const saved = useRef(start)
  const field = useRef(null)
  const gaps = gapsIn(now.text, application.gaps)
  const goodAddress = isAddress(now.to_address)

  const save = useRef(null)
  save.current = async () => {
    const patch = Object.fromEntries(Object.entries(now).filter(([key, value]) => value.trim() && value !== saved.current[key] && (key !== 'to_address' || isAddress(value))))
    if (!Object.keys(patch).length) return true
    const before = saved.current
    saved.current = { ...before, ...patch }
    const done = await saveApplication(job.id, patch)
    if (!done) saved.current = before
    return Boolean(done)
  }
  useEffect(() => {
    const timer = setTimeout(() => save.current(), 900)
    return () => clearTimeout(timer)
  }, [now])
  useEffect(() => () => { save.current(); clearToasts('gap') }, [])
  useEffect(() => { if (!gaps.length) clearToasts('gap') }, [gaps.length])

  const type = (key) => (e) => setNow({ ...now, [key]: e.target.value })
  const fill = (gap) => {
    field.current.focus()
    field.current.setSelectionRange(gap.at, gap.at + gap.text.length)
  }
  // The buttons stand below both sheets, so they ask here if everything is ready. Answers with the text, or nothing.
  bind.current = {
    ready: async () => {
      if (gaps.length) {
        fill(gaps[0])
        return notify({ id: 'gap', variant: 'warning', title: 'There is still a gap', message: `Please replace ${gaps[0].text} or delete it.` })
      }
      if (!goodAddress) return notify({ id: 'gap', variant: 'warning', title: 'Where should it go?', message: 'Please check the email address.' })
      if (!now.subject.trim() || !now.text.trim()) return notify({ id: 'gap', variant: 'warning', title: now.subject.trim() ? 'Your email is empty' : 'The subject is empty', message: 'Please write something first.' })
      return (await save.current()) ? now.text : undefined
    },
    settle: () => save.current(),
  }
  const again = async (tone, wish) => {
    if (await save.current()) changeApplication(job.id, { part: 'email', text: now.text.trim() ? now.text : application.text, tone, wish })
  }
  const closed = Boolean(busy)
  return (
    <motion.div {...rise}>
      <div className={`${letter} shadow-[0_10px_30px_-18px_rgb(15_15_15/0.35)] transition-colors focus-within:border-[#8a8a8a]`}>
        <Line name="To" bad={!goodAddress}><input type="email" value={now.to_address} disabled={closed} maxLength={320} onChange={type('to_address')} placeholder="jobs@company.com" className={input} /></Line>
        <Line name="Subject" bad={!now.subject.trim()}><input value={now.subject} disabled={closed} maxLength={200} onChange={type('subject')} className={`${input} font-medium`} /></Line>
        <div className="relative">
          <textarea ref={field} aria-label="Your email" value={now.text} disabled={closed} maxLength={5000} onChange={type('text')} className="field-sizing-content block min-h-56 w-full resize-none bg-transparent px-5 py-4 text-[14px] leading-6 outline-none disabled:text-mute max-lg:text-base" />
          {busy === 'write' && <Writing />}
        </div>
        <Attached job={job} />
        {gaps.length > 0 && !busy && (
          <p className="flex flex-wrap items-center gap-2 border-t border-line bg-amber-tint px-5 py-2.5 text-[13px] leading-[18px] font-medium text-amber">
            Fill in:{gaps.map((gap) => <button key={gap.at} type="button" onClick={() => fill(gap)} className="rounded-[7px] bg-paper px-2 py-1 font-medium text-ink underline-offset-2 hover:underline">{gap.text.slice(1, -1)}</button>)}
          </p>
        )}
        <div className="border-t border-line bg-page/60 p-3"><Wishes usual={applyWishes} tone={application.tone} busy={busy} onTone={(tone) => tone !== application.tone && again(tone)} onWish={(wish) => again(application.tone, wish)} /></div>
      </div>
      {application.error && <p role="alert" className="mt-4 flex gap-3 rounded-[16px] bg-red-tint p-4 text-[14px] leading-[21px]"><Icon path={icons.alert} className="mt-0.5 size-[18px] text-red" />{application.error}</p>}
      <History reply={application} />
    </motion.div>
  )
}

const letterLines = ['32%', '0%', '96%', '88%', '93%', '52%', '0%', '74%', '0%', '28%', '36%']
function Writing({ name = 'I am writing' }) {
  return (
    <div role="status" className="absolute inset-0 space-y-3 overflow-hidden bg-paper px-5 pt-5">
      <p className="text-[14px] leading-5 font-medium">{name}</p>
      <Lines widths={letterLines} />
    </div>
  )
}
/* The email before its first word. */
function BlankEmail({ writing }) {
  return (
    <div className={`${letter} shadow-[0_10px_30px_-18px_rgb(15_15_15/0.35)]`}>
      {['To', 'Subject'].map((name) => <p key={name} className="flex h-11 items-center gap-3 border-b border-line px-5"><span className="w-14 text-[13px] text-mute">{name}</span><span aria-hidden="true" className={`block h-2 rounded-full bg-well ${name === 'To' ? 'w-2/5' : 'w-3/5'}`} /></p>)}
      <div className="relative min-h-80">{writing ? <Writing name="I am writing your email" /> : <div className="space-y-3 px-5 pt-5 opacity-60"><p className="text-[14px] leading-5 text-mute">The email comes next</p>{letterLines.map((width, i) => <span key={i} aria-hidden="true" style={{ width }} className="block h-2 rounded-full bg-well" />)}</div>}</div>
    </div>
  )
}

/* What was decided can be read, but not changed. */
function Read({ application, pale }) {
  return (
    <div className={`${letter} ${pale ? 'text-mute' : ''}`}>
      <p className="border-b border-line px-5 py-3 text-[13px] leading-[18px]"><span className="block truncate text-mute">To {application.to_address}</span><span className="block font-medium break-words">{application.subject}</span></p>
      <p className="px-5 py-4 text-[14px] leading-6 break-words whitespace-pre-line">{application.text}</p>
    </div>
  )
}

/* Without the permission to send, the user does the last steps in Gmail. */
function ByHand({ job }) {
  const { application } = job
  const [copied, setCopied] = useState(false)
  const openGmail = () => {
    navigator.clipboard.writeText(application.text).then(() => setCopied(true), () => notify({ variant: 'error', title: 'The text was not copied', message: 'Please select it below and copy it yourself.' }))
    open(composeLink(application), '_blank', 'noopener')
  }
  const steps = [
    [copied ? 'The text is copied. Paste it in Gmail.' : 'Open Gmail. I copy the text for you.', <button key="mail" type="button" onClick={openGmail} className={quiet}><GmailMark className="h-3 w-4" />{copied ? 'Open again' : 'Open Gmail'}</button>],
    ['Save the CV and add it to the email.', <a key="cv" href={cvFile(job)} download={application.cv_name} className={quiet}><Icon path={icons.save} />Save the CV</a>],
    ['Send it, then tell me below.', null],
  ]
  return (
    <motion.div {...rise}>
      <h3 className="text-[18px] leading-6 tracking-[-0.02em]">Now you send it</h3>
      <ol className="mt-4 divide-y divide-line border-y border-line">
        {steps.map(([text, button], i) => <li key={i} className="flex min-h-16 flex-wrap items-center gap-x-3 gap-y-2 py-3 text-[14px] leading-5"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-page text-[13px] font-medium tabular-nums">{i + 1}</span><span className="min-w-0 flex-1 basis-40">{text}</span>{button}</li>)}
      </ol>
      <div className="mt-5"><Read application={application} /></div>
    </motion.div>
  )
}

/* It is out. The check mark draws itself. */
function Done({ job }) {
  const { user } = useApp()
  const { application } = job
  const sent = application.status === 'sent'
  const event = application.history.findLast((h) => h.did === 'sent' || h.did === 'sent_by_you' || h.did === 'approved')
  return (
    <motion.div {...rise}>
      <div role="status" className="grid place-items-center px-4 pt-6 pb-9 text-center">
        <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, ease }} className="grid size-16 place-items-center rounded-full bg-ink text-white">
          <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.25, ease }} /></svg>
        </motion.span>
        <h3 className="mt-5 text-[22px] leading-7 tracking-[-0.03em]">{sent ? 'Your application is out' : 'Done'}</h3>
        <p className="mt-1.5 max-w-[42ch] text-[14px] leading-[21px] text-pretty text-mute">{sent ? <>To {application.to_address}, {when(event.at)}</> : user.gmail ? 'You have applied for this job.' : 'This is a sample, so nothing was sent.'}</p>
        <p className="mt-5 flex flex-wrap justify-center gap-1.5 text-[13px] leading-[18px]">
          <span className="flex items-center gap-1.5 rounded-full bg-page px-3 py-1.5"><Icon path={icons.check} className="size-3.5" />In your list as Applied</span>
          {application.cv_url && <a href={application.cv_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 rounded-full bg-page px-3 py-1.5 transition-colors hover:bg-well"><DriveMark className="size-3.5" />CV in your Drive</a>}
        </p>
      </div>
      <Read application={application} />
      <History reply={application} />
    </motion.div>
  )
}

/* The CV beside the email, with a marker on what the job asks for. */
function CvSide({ job, busy }) {
  const { changeApplication, user } = useApp()
  const { application } = job
  const [wish, setWish] = useState('')
  const change = (e) => {
    e.preventDefault()
    if (!wish.trim()) return
    changeApplication(job.id, { part: 'cv', text: application.text, tone: application.tone, wish: wish.trim() })
    setWish('')
  }
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] leading-[18px] text-mute">
        <span className="mr-auto flex items-center gap-1.5"><span aria-hidden="true" className="h-3.5 w-5 rounded-[4px] bg-ink/[0.12]" />They ask for it</span>
        {application.cv_url && <a href={application.cv_url} target="_blank" rel="noopener noreferrer" className="flex h-8 items-center gap-1.5 font-medium text-ink underline-offset-4 hover:underline"><DriveMark className="size-3.5" />In your Drive</a>}
        {!application.cv_url && user.gmail && <span>Not saved in Drive</span>}
        <a href={cvFile(job)} target="_blank" rel="noopener noreferrer" className="flex h-8 items-center gap-1.5 font-medium text-ink underline-offset-4 hover:underline"><Icon path={icons.open} />PDF</a>
      </div>
      <motion.div key={application.version} {...rise}><CvPaper cv={application.cv} asked={askedFor(job.needs)} /></motion.div>
      {application.missing.length > 0 && <p className="mt-4 text-[13px] leading-[19px] text-pretty text-mute">Not in your CV, so I left it out: <span className="text-soft">{application.missing.join(', ')}</span></p>}
      {application.ready && (
        <form onSubmit={change} className="relative mt-4">
          <input aria-label="Change something in the CV" value={wish} maxLength={300} disabled={Boolean(busy)} onChange={(e) => setWish(e.target.value)} placeholder="Change something in the CV" className="h-11 w-full rounded-full border border-edge bg-paper pr-12 pl-4 text-[14px] outline-none placeholder:text-mute focus:border-ink disabled:opacity-50 max-lg:text-base" />
          <button type="submit" aria-label="Change the CV" disabled={Boolean(busy) || !wish.trim()} className="absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full bg-ink text-white transition-opacity disabled:opacity-25"><Icon path={icons.send} /></button>
        </form>
      )}
    </>
  )
}

/* The buttons at the end. There is always one black button, and it is the next step. */
function Buttons({ job, busy, bind, next, onNext, onClose }) {
  const { user, step, decideApplication, prepareApplication } = useApp()
  const { application } = job
  const { gmail } = user
  if (!application) {
    if (busy) return <p role="status" className="mr-auto text-[14px] text-mute">Nothing is sent without your yes</p>
    return <button type="button" disabled={Boolean(step) || !cvReady(user) || !job.apply_to} onClick={() => prepareApplication(job.id)} className={primary}>Prepare my application</button>
  }
  const decide = (what) => async () => {
    const text = what === 'approve' ? await bind.current?.ready() : undefined
    if (what !== 'approve' || text) decideApplication(job.id, what, text)
  }
  // Google's page comes instead of this one, so the way back is written down.
  const allow = async (e) => {
    e.preventDefault()
    sessionStorage.setItem('arcmail-desk', job.id)
    await bind.current?.settle()
    location.assign('/api/gmail/connect?send=true&jobs=true')
  }
  const closed = Boolean(busy)
  if (application.ready) {
    const hand = gmail && !gmail.can_send
    return (
      <>
        <span className={`mr-auto flex items-center gap-2 text-[13px] leading-[18px] text-mute ${hand ? 'max-sm:hidden' : ''}`}>{!gmail ? 'Sample, nothing is sent' : hand ? 'Google asks you once' : <><GmailMark className="h-3 w-4 max-sm:hidden" /><span className="truncate max-sm:hidden">{gmail.address}</span></>}</span>
        <button type="button" disabled={closed} onClick={decide('reject')} className={quiet}>Throw away</button>
        {hand && <button type="button" disabled={closed} onClick={decide('approve')} className={quiet}>Send it myself</button>}
        {hand ? <a href="/api/gmail/connect?send=true&jobs=true" onClick={allow} className={primary}><GmailMark className="h-3 w-4" />Let ARCMAIL send</a>
          : <button type="button" disabled={closed} onClick={decide('approve')} className={primary}><Icon path={icons.send} />{busy === 'approve' ? 'Sending' : gmail ? 'Approve and send' : 'Approve'}</button>}
      </>
    )
  }
  if (application.done) return <>{next ? <><button type="button" onClick={onClose} className={quiet}>Close</button><button type="button" onClick={onNext} className={primary}><span className="max-w-[15rem] truncate">Next: {next.title}</span><Icon path={icons.next} /></button></> : <button type="button" onClick={onClose} className={primary}>Close</button>}</>
  if (application.toSend) return <><button type="button" disabled={closed} onClick={decide('reopen')} className={`${quiet} mr-auto`}>Change it</button><button type="button" disabled={closed} onClick={decide('sent')} className={primary}><Icon path={icons.check} />I have sent it</button></>
  if (application.status === 'sending' && !application.stuck) return <p role="status" className="mr-auto text-[14px] text-mute">Gmail is sending it</p>
  if (!job.open) return <button type="button" onClick={onClose} className={primary}>Close</button>
  return <button type="button" disabled={closed} onClick={decide('reopen')} className={primary}>Put it back</button>
}

/* The desk for one application: the email at the left, the CV at the right, the yes at the bottom. On phones the two sheets lie behind each other. */
export default function ApplyDesk({ job, next, onNext, onClose }) {
  const { making } = useApp()
  const box = useRef(null)
  const bind = useRef(null)
  const cvPane = useRef(null)
  const [tab, setTab] = useState('email')
  const { application } = job
  const busy = making[job.id] ?? null
  // The window itself gets the focus, so no button is marked before anybody has touched one.
  useEffect(() => { box.current.showModal(); box.current.focus() }, [])
  // Something important has happened on the first sheet.
  const status = application?.status
  useEffect(() => { setTab('email') }, [status])
  useEffect(() => { if (busy === 'cv') cvPane.current.scrollTo({ top: 0, behavior: 'smooth' }) }, [busy])

  const email = !application ? <BlankEmail writing={busy === 'write'} />
    : application.ready ? <Email key={application.version} job={job} busy={busy} bind={bind} />
      : application.done ? <Done job={job} />
        : application.toSend ? <ByHand job={job} />
          : (
            <>
              {application.stuck && <p role="alert" className="mb-4 rounded-[16px] bg-red-tint p-4 text-[14px] leading-[21px]">Gmail did not confirm this. Look in your Sent folder first.</p>}
              <Read application={application} pale={status === 'rejected'} />
              <History reply={application} />
            </>
          )
  const pane = 'min-h-0 overflow-y-auto px-4 pt-5 pb-7 sm:px-7 lg:block'
  return (
    <dialog
      ref={box} tabIndex={-1} aria-label={`Application for ${job.title}`} onClose={onClose}
      className="m-auto h-svh max-h-none w-full max-w-none bg-transparent p-0 text-ink transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none backdrop:bg-ink/35 motion-reduce:transition-none sm:p-4 lg:h-[min(60rem,100svh)] lg:max-w-[80rem] starting:open:scale-[0.97] starting:open:opacity-0"
    >
      <div className="flex h-full flex-col overflow-hidden bg-paper shadow-sheet sm:rounded-[1.6rem]">
        <header className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-4 border-b border-line px-4 py-4 sm:px-7 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,30rem)_minmax(0,1fr)]">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={job.company} className="size-10 rounded-[12px] text-[15px]" />
            <div className="min-w-0"><h2 className="truncate text-[16px] leading-6 font-medium tracking-[-0.01em]">{job.title}</h2><p className="truncate text-[13px] leading-[18px] text-mute">{job.company}</p></div>
          </div>
          <div className="max-lg:order-3 max-lg:col-span-2"><Way job={job} doing={busy} /></div>
          <button type="button" aria-label="Close" onClick={() => box.current.close()} className="grid size-10 place-items-center justify-self-end rounded-full text-mute transition-colors hover:bg-page hover:text-ink"><Icon path={icons.close} /></button>
        </header>
        <div className="shrink-0 px-4 pt-3 lg:hidden"><Choice label="Sheet" options={[['email', 'Email'], ['cv', 'CV']]} value={tab} onPick={setTab} /></div>

        <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-2">
          <div className={`${pane} ${tab === 'email' ? 'flex-1' : 'hidden'}`}>{email}</div>
          <div ref={cvPane} className={`${pane} bg-page max-lg:mt-3 lg:border-l lg:border-line ${tab === 'cv' ? 'flex-1' : 'hidden'}`}>
            {application && busy !== 'cv' ? <CvSide job={job} busy={busy} /> : <><p role="status" className="mb-3 flex h-8 items-center text-[14px] font-medium">{busy === 'write' ? <><Icon path={icons.check} className="mr-2 size-4" />Your CV is ready</> : busy ? application ? 'I am changing your CV' : 'I am making your CV' : ''}</p><BlankCv still={busy !== 'cv'} /></>}
          </div>
        </div>

        <footer key={status} className="flex min-h-[4.5rem] shrink-0 flex-wrap items-center justify-end gap-2 border-t border-line px-4 py-3.5 sm:px-7"><Buttons job={job} busy={busy} bind={bind} next={next} onNext={onNext} onClose={() => box.current.close()} /></footer>
      </div>
      {/* The browser puts a dialog above everything else, so it needs the messages inside. At the top they leave the buttons free. */}
      <Toaster position="top-center" />
    </dialog>
  )
}
