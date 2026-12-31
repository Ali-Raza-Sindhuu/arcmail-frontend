import { useMemo, useState } from 'react'
import { cvReady, isAddress } from '../../lib/apply.js'
import { calendarLink, stepOf } from '../../lib/tasks.js'
import { count, dayOf } from '../../lib/inbox.js'
import { findQuote } from '../../lib/finds.js'
import { nameOfType, stages } from '../../lib/jobs.js'
import { useApp } from '../../lib/store.jsx'
import Popover, { Option } from '../app/Popover.jsx'
import { Back, Close } from '../app/Open.jsx'
import { Due, Fold, bar, primary, quiet } from '../app/parts.jsx'
import Avatar from '../app/Avatar.jsx'
import { GmailMark, Icon, icons } from '../ui.jsx'
import Assistant, { FollowUp, Reminder } from './Assistant.jsx'
import { Papers } from './CvPaper.jsx'
import CvSheet from './CvSheet.jsx'
import Fit from './Fit.jsx'
import Ad from './find/Ad.jsx'
import { useAd } from './find/FindDetail.jsx'
import Proof from './find/Proof.jsx'
import Specs, { KeyFacts } from './find/Specs.jsx'
import { Notes, Story } from './Story.jsx'
import Way from './Way.jsx'
import { MoveAsk } from './Yes.jsx'
import { useDesk } from './useDesk.js'

const siteOf = (link) => new URL(link).hostname.replace(/^www\./, '')

/* The address an application goes to, for ads that do not name one. */
function AddAddress({ job }) {
  const { setApplyTo } = useApp()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="mt-3 flex items-center gap-2 text-[13px] leading-[18px] font-medium text-mute underline-offset-4 transition-colors hover:text-ink hover:underline"><Icon path={icons.mail} />I know their email address</button>
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (isAddress(text)) setApplyTo(job.id, text.trim()) }} className="relative mt-3 max-w-md">
      <input type="email" required autoFocus aria-label="Their email address" value={text} maxLength={320} onChange={(e) => setText(e.target.value)} placeholder="jobs@company.com" className="h-11 w-full rounded-full border border-edge bg-paper pr-12 pl-4 text-[14px] outline-none placeholder:text-mute focus:border-ink max-lg:text-base" />
      <button type="submit" aria-label="Save the address" disabled={!isAddress(text)} className="absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-full bg-ink text-white transition-opacity disabled:opacity-25"><Icon path={icons.check} /></button>
    </form>
  )
}

/* A job the user can still apply for. The agent makes the CV and the email, and there is one next step at a time. */
function Apply({ job, ad }) {
  const { user, step, making, moveJob, prepareApplication, decideApplication } = useApp()
  const [, openDesk] = useDesk()
  const [cv, setCv] = useState(false)
  const { application } = job
  const doing = making[job.id]
  const show = () => openDesk(job.id)
  const start = () => {
    if (!cvReady(user)) return setCv(true)
    openDesk(job.id)
    prepareApplication(job.id)
  }
  const no = <button key="no" type="button" onClick={() => moveJob(job.id, 'passed')} className={quiet}>Not for me</button>
  // A job from a board has a form on their page. The user fills it in.
  const form = job.post && !job.post.gone_at && <a key="form" href={job.post.apply_url} target="_blank" rel="noopener noreferrer" className={job.apply_to ? quiet : primary}><Icon path={icons.open} />Open their form</a>
  const did = <button key="did" type="button" onClick={() => moveJob(job.id, 'applied')} className={job.apply_to || form ? quiet : primary}><Icon path={icons.check} />I have applied</button>
  const keep = <button key="save" type="button" onClick={() => moveJob(job.id, 'saved')} className={job.apply_to ? quiet : primary}>Save it</button>
  const to = job.apply_to && <span className="flex min-w-0 items-center gap-1.5"><Icon path={icons.mail} className="size-3.5" /><span className="truncate">{application?.to_address ?? job.apply_to}</span></span>
  const saved = job.status === 'saved'

  const [title, note, buttons] = doing && !application ? [doing === 'write' ? 'I am writing your email' : 'I am making your CV', 'Nothing is sent without your yes', <button key="watch" type="button" onClick={show} className={quiet}>Watch</button>]
    : application?.ready ? ['Your application is ready', to, <><button key="check" type="button" onClick={show} className={primary}>Check and send</button>{no}</>]
    : application?.toSend ? ['Now you send it', to, <button key="on" type="button" onClick={show} className={primary}>Go on</button>]
    : application?.status === 'sending' ? [application.stuck ? 'Gmail did not confirm' : 'Gmail is sending it', to, <button key="look" type="button" onClick={show} className={quiet}>Look</button>]
    : application?.status === 'rejected' ? [saved ? 'Send your application' : 'Is this one for you?', 'You threw your application away', <><button key="back" type="button" onClick={() => { show(); decideApplication(job.id, 'reopen') }} className={primary}>Take it back</button>{saved ? did : no}{ad}</>]
    : [saved ? 'Send your application' : 'Is this one for you?', to, <>{job.apply_to && <button key="go" type="button" disabled={Boolean(step)} onClick={start} className={primary}><Icon path={icons.pen} />Prepare my application</button>}{form}{saved ? did : <>{keep}{no}</>}{ad}</>]
  return (
    <section aria-label="What to do now" className="group/apply mt-5 rounded-[16px] bg-page p-4">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5"><p role="status" className="min-w-0 text-[16px] leading-6 font-medium text-balance">{title}</p>{job.due && <Due email={{ deadline: job.due }} />}</div>
          {note && <div className="mt-1 text-[13px] leading-[19px] text-mute">{note}</div>}
          {job.applyLate && <p className="mt-1 text-[13px] leading-[19px] text-mute">The last day was {job.applyWhen}</p>}
          <div className="mt-3 flex flex-wrap gap-2">{buttons}</div>
          {job.post?.gone_at && <p className="mt-2 flex items-center gap-1.5 text-[13px] leading-[19px] text-amber"><Icon path={icons.alert} className="size-3.5" />The ad is gone since {dayOf(new Date(job.post.gone_at))}</p>}
          {!job.apply_to && !application && !job.post && <AddAddress job={job} />}
        </div>
        {(job.apply_to || application) && <Papers working={Boolean(doing)} className="max-sm:hidden" />}
      </div>
      {cv && <CvSheet onClose={() => setCv(false)} />}
    </section>
  )
}

/* The one thing to do now, with its time and its buttons. */
function Now({ job }) {
  const { moveJob, tasks, changeTask } = useApp()
  const [asking, setAsking] = useState(false)
  const move = (status) => () => moveJob(job.id, status)
  const ad = job.link && !job.post && <a href={job.link} target="_blank" rel="noopener noreferrer" title={job.link} className={quiet}><Icon path={icons.open} />Open on {siteOf(job.link)}</a>
  if (job.over) {
    return (
      <section className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-page p-5">
        <p className="text-[14px] leading-[21px]">{job.status === 'passed' ? 'Not for you' : 'Rejected'}</p>
        {job.status === 'passed' && <button type="button" onClick={move('found')} className={quiet}>Put it back</button>}
      </section>
    )
  }
  if (job.open && !job.warning) return <Apply job={job} ad={ad} />
  const task = stepOf(job, tasks)
  if (!job.open && !task && job.follow_up && (job.follow_up.now || asking)) return <FollowUp job={job} />
  const [title, note, buttons] = job.open ? ['Do not apply here', 'Send no money, no ID and no bank details. Open none of its links.', <><button key="no" type="button" onClick={move('passed')} className={primary}>Take it off my list</button>{job.status === 'found' && <button key="save" type="button" onClick={move('saved')} className={quiet}>Save it anyway</button>}</>]
    : task ? [task.title, '', <><button key="done" type="button" onClick={() => changeTask(task, { done: true })} className={primary}><Icon path={icons.check} />Done</button>{task.due && !task.late && <a key="cal" href={calendarLink(task)} target="_blank" rel="noopener noreferrer" className={quiet}><Icon path={icons.calendar} />Add to calendar</a>}{ad}</>]
      : [job.silent >= 14 ? `No answer for ${count(job.silent, 'day')}` : 'Wait for their answer', job.silent >= 14 ? 'You can ask them now.' : `${job.appliedLast ? 'You applied' : 'Last sign'} ${job.lastWhen}`, ad]
  return (
    <section aria-label="What to do now" className={`mt-5 rounded-[16px] p-4 ${job.open ? 'bg-red-tint' : 'bg-page'}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5"><p className="min-w-0 flex-1 text-[16px] leading-6 font-medium text-balance">{title}</p>{job.due && <Due email={{ deadline: job.due }} />}</div>
      {note && <p className="mt-1 text-[14px] leading-[21px] text-soft">{note}</p>}
      {buttons && <div className="mt-3 flex flex-wrap gap-2">{buttons}</div>}
      {!job.open && !task && <Reminder job={job} onAsk={() => setAsking(true)} />}
    </section>
  )
}

/* Everything about one job: what to do, how it fits, what the ad says, and the emails behind it. */
export default function JobDetail({ job, onBack, onProfile, onAd }) {
  const { moveJob, removeJob } = useApp()
  const [, openDesk] = useDesk()
  const [asking, setAsking] = useState(false)
  const facts = [
    [icons.pin, job.location], [icons.laptop, nameOfType[job.work_type]], [icons.jobs, nameOfType[job.job_type]], [icons.person, job.level], [icons.coin, job.salary],
    [icons.calendar, job.start && `Starts: ${job.start}`], [icons.clock, !job.open && job.appliedWhen && `Applied ${job.appliedWhen}`],
  ].filter(([, text]) => text)
  const url = job.emails.find((e) => e.url)?.url
  const [ad] = useAd(job.post?.id)
  const sections = useMemo(() => ad?.sections ?? [], [ad])
  const [jump, setJump] = useState(null)
  // Everything the board says about it, with the user's own copy of the job.
  const post = job.post && { ...job.post, company: job.company, way: ad?.way ?? 'greenhouse', work_type: job.work_type, job_type: job.job_type, salary: job.salary, level: ad?.level }
  const interview = job.status === 'interview' || job.status === 'offer'
  return (
    <article className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className={bar}>
        <Back onBack={onBack} />
        <Popover label={`Stage: ${job.stage.name}. Change it`} look="flex h-9 items-center gap-1.5 rounded-[10px] px-2 text-[14px] font-medium transition-colors hover:bg-page" button={<><span className={`rounded-[7px] px-2 py-0.5 text-[12px] leading-[18px] ${job.stage.tone}`}>{job.stage.name}</span><Icon path={icons.down} className="size-3.5 text-mute" /></>}>
          {(close) => stages.map((s) => <Option key={s.id} active={s.id === job.status} onClick={() => { close(); if (s.id !== job.status) moveJob(job.id, s.id) }}>{s.name}</Option>)}
        </Popover>
        <button type="button" onClick={onAd} aria-label="Paste the ad" title="Paste the ad" className="ml-auto grid size-9 place-items-center rounded-[10px] text-soft transition-colors hover:bg-page hover:text-ink"><Icon path={icons.copy} /></button>
        {url && <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Open in Gmail" title="Open in Gmail" className="grid size-9 place-items-center rounded-[10px] transition-colors hover:bg-page"><GmailMark className="h-3 w-4" /></a>}
        <Close />
      </div>

      {/* The space at the end keeps the last lines above a toast. */}
      <div className="relative @container min-h-0 flex-1 overflow-y-auto px-5 pt-6 pb-28 lg:px-8">
        <div className="flex items-start gap-3.5">
          <Avatar name={job.company} className="size-11 rounded-[13px] text-[17px]" />
          <div className="min-w-0 flex-1">
            <h2 className="text-[20px] leading-7 font-normal tracking-[-0.035em] text-balance">{job.title}</h2>
            <p className="text-[14px] leading-[21px] text-mute">{job.company}{job.contact && `, contact: ${job.contact}`}</p>
          </div>
        </div>
        {!post && facts.length > 0 && <ul className="mt-4 flex flex-wrap gap-1.5 text-[13px] leading-[18px] text-soft">{facts.map(([icon, text]) => <li key={text} className="flex items-center gap-1.5 rounded-full bg-page px-3 py-1.5"><Icon path={icon} className="size-3.5" />{text}</li>)}</ul>}

        {job.warning && <p role="alert" className="mt-5 flex gap-3 rounded-[16px] bg-red-tint p-4 text-[14px] leading-[21px]"><Icon path={icons.alert} className="mt-0.5 size-[18px] text-red" /><span><span className="block font-medium text-red">This may be a fake</span>{job.warning}</span></p>}
        {post && <KeyFacts post={post} />}
        {!job.over && <Way job={job} />}
        {job.suggestion && <section aria-label="Waits for your yes" className="mt-5 rounded-[18px] border-[1.5px] border-ink p-5"><MoveAsk key={job.suggestion.email_id} job={job} bare /></section>}
        <Now job={job} />
        {!job.warning && !job.over && <Assistant key={interview} job={job} first={interview ? 'talk' : 'letter'} />}
        {!job.warning && job.reach && <Proof reach={job.reach} canShow={(p) => p.at === 'text' && Boolean(findQuote(sections, p.quote))} onShow={post && ((p) => setJump({ quote: p.quote }))} />}
        {post && <Specs post={post} />}
        {!job.warning && <Fit job={job} onProfile={onProfile} onAd={onAd} />}
        {post && ad && <Fold name="The whole ad" icon={icons.text} open={Boolean(jump)} className="mt-6"><Ad sections={sections} skills={ad.skills} jump={jump} /></Fold>}

        <div className="mt-6 divide-y divide-line border-y border-line">
          {job.application?.done && <button type="button" onClick={() => openDesk(job.id)} className="flex min-h-10 w-full items-center gap-2.5 text-left text-[14px] leading-5 text-soft transition-colors hover:text-ink"><Icon path={icons.send} />Your application<Icon path={icons.next} className="ml-auto size-4 text-mute" /></button>}
          {job.description && !post && <Fold name="About the work" icon={icons.text}><p className="text-[14px] leading-6 text-pretty text-soft">{job.description}</p></Fold>}
          <Fold name="Your notes" icon={icons.pen} aside={job.notes ? 'written' : null} open={Boolean(job.notes)}><Notes job={job} /></Fold>
          <Fold name="Emails and steps" icon={icons.mail} aside={job.story.length}><Story story={job.story} /></Fold>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-[14px]">
          {asking ? <><span className="mr-2 text-soft">Remove it with your notes?</span><button type="button" onClick={() => { removeJob(job.id); onBack() }} className={primary}>Remove</button><button type="button" onClick={() => setAsking(false)} className={quiet}>Keep</button></>
            : <button type="button" onClick={() => setAsking(true)} className="flex items-center gap-2 font-medium text-mute underline-offset-4 transition-colors hover:text-ink hover:underline"><Icon path={icons.bin} />Remove from my list</button>}
        </div>
      </div>
    </article>
  )
}
