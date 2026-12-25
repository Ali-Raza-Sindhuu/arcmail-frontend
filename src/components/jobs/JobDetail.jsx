import { useState } from 'react'
import { calendarLink, stepOf } from '../../lib/tasks.js'
import { count } from '../../lib/inbox.js'
import { nameOfType, stages } from '../../lib/jobs.js'
import { useApp } from '../../lib/store.jsx'
import Popover, { Option } from '../app/Popover.jsx'
import { Back, Close } from '../app/Open.jsx'
import { Due, Fold, bar, primary, quiet } from '../app/parts.jsx'
import Avatar from '../app/Avatar.jsx'
import { GmailMark, Icon, icons } from '../ui.jsx'
import Fit from './Fit.jsx'
import { Notes, Story } from './Story.jsx'
import Way from './Way.jsx'

const siteOf = (link) => new URL(link).hostname.replace(/^www\./, '')

/* The one thing to do now, with its time and its buttons. */
function Now({ job }) {
  const { moveJob, tasks, changeTask } = useApp()
  const move = (status) => () => moveJob(job.id, status)
  const ad = job.link && <a href={job.link} target="_blank" rel="noopener noreferrer" title={job.link} className={quiet}><Icon path={icons.open} />Open on {siteOf(job.link)}</a>
  if (job.over) {
    return (
      <section className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-page p-5">
        <p className="text-[14px] leading-[21px]">{job.status === 'passed' ? 'Not for you' : 'Closed'}</p>
        {job.status === 'passed' && <button type="button" onClick={move('found')} className={quiet}>Put it back</button>}
      </section>
    )
  }
  const task = stepOf(job, tasks)
  const until = job.applyLate ? `The last day was ${job.applyWhen}` : ''
  const [title, note, buttons] = job.warning && job.open ? ['Do not apply here', 'Send no money, no ID and no bank details. Open none of its links.', <><button key="no" type="button" onClick={move('passed')} className={primary}>Take it off my list</button>{job.status === 'found' && <button key="save" type="button" onClick={move('saved')} className={quiet}>Save it anyway</button>}</>]
    : job.status === 'found' ? ['Is this one for you?', until, <><button key="save" type="button" onClick={move('saved')} className={primary}>Save it</button><button key="no" type="button" onClick={move('passed')} className={quiet}>Not for me</button>{ad}</>]
    : job.status === 'saved' ? ['Send your application', until, <><button key="did" type="button" onClick={move('applied')} className={primary}><Icon path={icons.check} />I have applied</button>{ad}</>]
      : task ? [task.title, '', <><button key="done" type="button" onClick={() => changeTask(task, { done: true })} className={primary}><Icon path={icons.check} />Done</button>{task.due && !task.late && <a key="cal" href={calendarLink(task)} target="_blank" rel="noopener noreferrer" className={quiet}><Icon path={icons.calendar} />Add to calendar</a>}{ad}</>]
        : [job.silent >= 14 ? `No answer for ${count(job.silent, 'day')}` : 'Wait for their answer', job.silent >= 14 ? 'You can ask them now.' : `${job.appliedLast ? 'You applied' : 'Last sign'} ${job.lastWhen}`, ad]
  return (
    <section aria-label="What to do now" className={`mt-5 rounded-[16px] p-4 ${job.warning && job.open ? 'bg-red-tint' : 'bg-page'}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5"><p className="min-w-0 flex-1 text-[16px] leading-6 font-medium text-balance">{title}</p>{job.due && <Due email={{ deadline: job.due }} />}</div>
      {note && <p className="mt-1 text-[14px] leading-[21px] text-soft">{note}</p>}
      {buttons && <div className="mt-3 flex flex-wrap gap-2">{buttons}</div>}
    </section>
  )
}

/* Everything about one job: what to do, how it fits, what the ad says, and the emails behind it. */
export default function JobDetail({ job, onBack, onProfile, onAd }) {
  const { moveJob, removeJob } = useApp()
  const [asking, setAsking] = useState(false)
  const facts = [
    [icons.pin, job.location], [icons.laptop, nameOfType[job.work_type]], [icons.jobs, nameOfType[job.job_type]], [icons.person, job.level], [icons.coin, job.salary],
    [icons.calendar, job.start && `Starts: ${job.start}`], [icons.clock, !job.open && job.appliedWhen && `Applied ${job.appliedWhen}`],
  ].filter(([, text]) => text)
  const url = job.emails.find((e) => e.url)?.url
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
      <div className="relative min-h-0 flex-1 overflow-y-auto px-5 pt-6 pb-28 lg:px-8">
        <div className="flex items-start gap-3.5">
          <Avatar name={job.company} className="size-11 rounded-[13px] text-[17px]" />
          <div className="min-w-0 flex-1">
            <h2 className="text-[20px] leading-7 font-normal tracking-[-0.035em] text-balance">{job.title}</h2>
            <p className="text-[14px] leading-[21px] text-mute">{job.company}{job.contact && `, contact: ${job.contact}`}</p>
          </div>
        </div>
        {facts.length > 0 && <ul className="mt-4 flex flex-wrap gap-1.5 text-[13px] leading-[18px] text-soft">{facts.map(([icon, text]) => <li key={text} className="flex items-center gap-1.5 rounded-full bg-page px-3 py-1.5"><Icon path={icon} className="size-3.5" />{text}</li>)}</ul>}

        {job.warning && <p role="alert" className="mt-5 flex gap-3 rounded-[16px] bg-red-tint p-4 text-[14px] leading-[21px]"><Icon path={icons.alert} className="mt-0.5 size-[18px] text-red" /><span><span className="block font-medium text-red">This may be a fake</span>{job.warning}</span></p>}
        {!job.over && <Way job={job} />}
        <Now job={job} />
        {!job.warning && <Fit job={job} onProfile={onProfile} onAd={onAd} />}

        <div className="mt-6 divide-y divide-line border-y border-line">
          {job.description && <Fold name="About the work" icon={icons.text}><p className="text-[14px] leading-6 text-pretty text-soft">{job.description}</p></Fold>}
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
