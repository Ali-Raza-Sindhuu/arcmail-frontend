import { useState } from 'react'
import { calendarLink } from '../../lib/tasks.js'
import { count } from '../../lib/inbox.js'
import { nameOfType, stages } from '../../lib/jobs.js'
import { useApp } from '../../lib/store.jsx'
import Popover, { Option } from '../app/Popover.jsx'
import { bar, primary, quiet } from '../app/parts.jsx'
import Avatar from '../app/Avatar.jsx'
import { GmailMark, Icon, icons } from '../ui.jsx'
import Fit from './Fit.jsx'
import { Notes, Story } from './Story.jsx'
import Way from './Way.jsx'

const siteOf = (link) => new URL(link).hostname.replace(/^www\./, '')

/* The one thing to do now, with its buttons. */
function Now({ job }) {
  const { moveJob, tasks, changeTask } = useApp()
  const move = (status) => () => moveJob(job.id, status)
  const ad = job.link && <a href={job.link} target="_blank" rel="noopener noreferrer" title={job.link} className={quiet}><Icon path={icons.open} />Open on {siteOf(job.link)}</a>
  if (job.over) {
    return (
      <section className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-page p-5">
        <p className="text-[14px] leading-[21px]"><span className="block font-medium">{job.status === 'passed' ? 'You did not want this one' : 'This application is closed'}</span><span className="text-[14px] text-mute">{job.status === 'passed' ? 'It stays here, so I do not show it to you again.' : 'Nothing is left to do here.'}</span></p>
        {job.status === 'passed' && <button type="button" onClick={move('found')} className={quiet}>Put it back</button>}
      </section>
    )
  }
  const step = tasks.find((t) => t.kind === 'job' && t.id === job.id)
  const task = step ?? tasks.find((t) => t.kind === 'email' && job.emails.some((e) => e.email_id === t.id && e.kind !== 'opening'))
  const until = job.applyWhen && !job.applyLate ? `You can apply until ${job.applyWhen}.` : job.applyLate ? `The last day was ${job.applyWhen}. Maybe it is still open.` : ''
  const [name, title, note, buttons] = job.warning && job.open ? ['My advice', 'Do not apply here', 'Do not send money, your ID or your bank details, and do not open its links.', <><button key="no" type="button" onClick={move('passed')} className={primary}>Take it off my list</button>{job.status === 'found' && <button key="save" type="button" onClick={move('saved')} className={quiet}>Save it anyway</button>}</>]
    : job.status === 'found' ? ['Your turn', 'Is this one for you?', until || 'Save it, and it goes to your tasks until you have applied.', <><button key="save" type="button" onClick={move('saved')} className={primary}>Save it</button><button key="no" type="button" onClick={move('passed')} className={quiet}>Not for me</button>{ad}</>]
    : job.status === 'saved' ? ['What to do next', 'Send your application', until || 'The ad names no last day. Sooner is better.', <><button key="did" type="button" onClick={move('applied')} className={primary}><Icon path={icons.check} />I have applied</button>{ad}</>]
      : task ? ['What to do next', task.title, task.due ? `${task.late ? 'It was due' : 'Due'} ${task.dueWhen}.` : '', <><button key="done" type="button" onClick={() => changeTask(task, { done: true })} className={primary}><Icon path={icons.check} />Done</button>{task.due && !task.late && <a key="cal" href={calendarLink(task)} target="_blank" rel="noopener noreferrer" className={quiet}><Icon path={icons.calendar} />Add to calendar</a>}{ad}</>]
        : ['Their turn', job.silent >= 14 ? `No answer for ${count(job.silent, 'day')}` : 'You only have to wait', job.silent >= 14 ? 'A short, friendly question is normal now.' : `${job.appliedLast ? 'You applied' : 'Their last sign was'} ${job.lastWhen}. I tell you when they write.`, ad]
  return (
    <section className="mt-5 rounded-[16px] bg-page p-4">
      <h3 className="text-[13px] text-mute">{name}</h3>
      <p className="mt-1 text-[15px] leading-[22px] font-medium text-balance">{title}</p>
      {note && <p className={`mt-1 text-[14px] leading-[21px] ${(job.open && job.applySoon) || (task && !job.open && task.dueRank === 0) ? 'text-ink' : 'text-mute'}`}>{note}</p>}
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
    [icons.calendar, job.start && `Starts: ${job.start}`], [icons.clock, job.open && job.applyWhen ? `Apply until ${job.applyWhen}` : job.appliedWhen && `Applied ${job.appliedWhen}`],
  ].filter(([, text]) => text)
  const url = job.emails.find((e) => e.url)?.url
  return (
    <article className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className={bar}>
        <button type="button" onClick={onBack} className="flex h-10 items-center gap-1 rounded-[10px] pr-3 text-[14px] font-medium lg:hidden"><Icon path={icons.back} />Back</button>
        <Popover label={`Stage: ${job.stage.name}. Change it`} look="flex h-9 items-center gap-1.5 rounded-[10px] px-2 text-[14px] font-medium transition-colors hover:bg-page" button={<><span className={`rounded-[7px] px-2 py-0.5 text-[12px] leading-[18px] ${job.stage.tone}`}>{job.stage.name}</span><Icon path={icons.down} className="size-3.5 text-mute" /></>}>
          {(close) => stages.map((s) => <Option key={s.id} active={s.id === job.status} onClick={() => { close(); if (s.id !== job.status) moveJob(job.id, s.id) }}>{s.name}</Option>)}
        </Popover>
        <button type="button" onClick={onAd} className="ml-auto flex h-9 items-center gap-2 rounded-[10px] px-3 text-[14px] font-medium transition-colors hover:bg-page"><Icon path={icons.copy} /><span className="max-sm:hidden">Paste the ad</span></button>
        {url && <a href={url} target="_blank" rel="noopener noreferrer" className="flex h-9 items-center gap-2 rounded-[10px] px-3 text-[14px] font-medium transition-colors hover:bg-page"><GmailMark className="h-3 w-4" /><span className="max-sm:hidden">Open in Gmail</span></a>}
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

        {job.warning && <p role="alert" className="mt-5 flex gap-3 rounded-[18px] bg-well p-4 text-[14px] leading-[21px] text-ink"><Icon path={icons.alert} className="mt-0.5 size-[18px]" /><span><span className="block font-medium">Be careful with this job</span>{job.warning}</span></p>}
        {!job.over && <Way job={job} />}
        <Now job={job} />
        {!job.warning && <Fit job={job} onProfile={onProfile} onAd={onAd} />}

        <section className="mt-6">
          <h3 className="text-[15px] font-normal tracking-[-0.015em]">The work</h3>
          <p className="mt-2 text-[14px] leading-6 text-pretty text-soft">{job.description ?? 'The emails do not describe it.'}</p>
        </section>
        <Notes job={job} />
        <Story story={job.story} />

        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-5 text-[14px]">
          {asking ? <><span className="mr-2 text-soft">Remove it with your notes?</span><button type="button" onClick={() => { removeJob(job.id); onBack() }} className={primary}>Remove</button><button type="button" onClick={() => setAsking(false)} className={quiet}>Keep</button></>
            : <button type="button" onClick={() => setAsking(true)} className="flex items-center gap-2 font-medium text-mute underline-offset-4 transition-colors hover:text-ink hover:underline"><Icon path={icons.bin} />Remove from my list</button>}
        </div>
      </div>
    </article>
  )
}
