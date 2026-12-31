import { useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useSearchParams } from 'react-router-dom'
import { ageOf } from '../../lib/finds.js'
import { count, dayOf } from '../../lib/inbox.js'
import { quietDays, stageById } from '../../lib/jobs.js'
import { useApp } from '../../lib/store.jsx'
import Avatar from '../app/Avatar.jsx'
import Popover, { Option } from '../app/Popover.jsx'
import { Due } from '../app/parts.jsx'
import { Icon, icons } from '../ui.jsx'
import Yes from './Yes.jsx'

// A job they look at right now is still one the user has applied for.
const columns = [['saved', ['saved']], ['applied', ['applied', 'in_review']], ['interview', ['interview']], ['offer', ['offer']], ['rejected', ['rejected']]]

/* When it was saved, sent, or decided. The column says which of them; the title says it in full. */
function signOf(job) {
  const moved = job.history.findLast((h) => h.to === job.status)?.at ?? job.emails.find((e) => e.kind === job.status)?.received_at
  if (job.status === 'saved') return ['Saved', moved ?? job.history[0]?.at ?? job.updated_at]
  if (job.status === 'applied' || job.status === 'in_review') return ['Applied', job.applied_at ?? job.updated_at]
  return [{ interview: 'Interview since', offer: 'Offer', rejected: 'Rejected' }[job.status], moved ?? job.updated_at]
}

/* The one thing that matters most about a job now. More than one would only be noise. */
function Signal({ job }) {
  const silent = job.follow_up?.now ? quietDays(job) : 0
  if (job.suggestion) return <span title={`An email says ${stageById[job.suggestion.to].name}. It waits for your yes above.`} className="rounded-[8px] border border-dashed border-ink px-1.5 leading-[18px] font-medium text-ink">{stageById[job.suggestion.to].name}?</span>
  if (silent > 0) return <span title={`${count(silent, 'day')} without a word. Time to ask them again`} className="inline-flex items-center gap-1 rounded-[8px] bg-amber-tint px-1.5 py-px font-medium text-amber"><Icon path={icons.bell} className="size-3" />{count(silent, 'day')}</span>
  if (job.due) return <Due email={{ deadline: job.due }} />
  if (job.status === 'in_review') return <span className="text-soft">In review</span>
  if (job.score !== null && job.open) return <span title={job.fit?.words} className="font-medium text-ink tabular-nums">{job.score}%</span>
  return null
}

/* A job is a line in its column, not a box in a box. */
function Row({ job, held, onHold, onOpen }) {
  const { moveJob } = useApp()
  const [name, at] = signOf(job)
  const date = new Date(at)
  const place = [job.company, job.location && job.location[0].toUpperCase() + job.location.slice(1), job.salary].filter(Boolean).join(', ')
  return (
    <motion.li layout="position" layoutId={`job-${job.id}`} transition={{ type: 'spring', stiffness: 420, damping: 38 }} className="border-t border-line first:border-t-0">
      <div
        draggable onDragStart={(e) => { e.dataTransfer.setData('text/plain', String(job.id)); e.dataTransfer.effectAllowed = 'move'; onHold(job) }} onDragEnd={() => onHold(null)}
        className={`group/card relative -mx-2 my-1 cursor-grab rounded-[12px] bg-paper px-2 py-2.5 transition-[background-color,opacity] hover:bg-page active:cursor-grabbing ${held ? 'opacity-40' : ''}`}
      >
        <div className="flex items-start gap-1">
          <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left text-[14px] leading-5 font-medium text-pretty before:absolute before:inset-0 before:rounded-[12px]"><span className="line-clamp-2">{job.title}</span></button>
          <div className="relative -mt-1 -mr-1 opacity-0 transition-opacity group-focus-within/card:opacity-100 group-hover/card:opacity-100 has-[[aria-expanded=true]]:opacity-100 [@media(hover:none)]:opacity-100">
            <Popover label={`Move ${job.title}`} align="right" look="grid size-7 place-items-center rounded-[9px] text-mute transition-colors hover:bg-well hover:text-ink" button={<Icon path={icons.more} className="size-4" />}>
              {(close) => [...columns.map(([id]) => id), 'passed'].map((id) => <Option key={id} active={id === job.status} onClick={() => { close(); if (id !== job.status) moveJob(job.id, id) }}>{stageById[id].name}</Option>)}
            </Popover>
          </div>
        </div>
        <p title={place} className="mt-1.5 flex items-center gap-2 text-[13px] leading-5 text-soft"><Avatar name={job.company} heat={job.warning ? 'now' : null} className="size-5 rounded-[6px] text-[11px]" /><span className="truncate">{job.company}</span></p>
        <div className="mt-1.5 flex min-h-[22px] items-center justify-between gap-2 text-[13px] leading-5 text-mute">
          <time dateTime={at} title={`${name} ${date.toLocaleString('en-GB', { dateStyle: 'full', timeStyle: 'short' })}`} className="tabular-nums"><span className="sr-only">{name} </span>{ageOf(date) === 'today' ? 'Today' : dayOf(date)}</time>
          <Signal job={job} />
        </div>
      </div>
    </motion.li>
  )
}

/* Jobs that stand in no column: found in the emails, or not for the user. They open in the list. */
const Beside = ({ icon, onClick, disabled, children }) => <button type="button" disabled={disabled} onClick={onClick} className="-mx-2 my-1 flex w-[calc(100%+1rem)] items-center gap-2 rounded-[12px] px-2 py-2.5 text-left text-[13px] leading-5 text-soft transition-colors hover:bg-page hover:text-ink disabled:opacity-40">{icon && <Icon path={icon} className="size-4 text-mute" />}<span className="min-w-0 flex-1">{children}</span><Icon path={icons.next} className="size-3.5 text-mute" /></button>

const byCare = (a, b) => Boolean(b.suggestion) - Boolean(a.suggestion) || (a.due ? new Date(a.due) : 9e15) - (b.due ? new Date(b.due) : 9e15) || Boolean(b.follow_up?.now) - Boolean(a.follow_up?.now) || b.last - a.last

/* All applications at once, on one white sheet. A job can be pulled to another column, or moved with its menu. */
export default function Board({ set, query, unread }) {
  const { jobs, step, moveJob, startJobs } = useApp()
  const [, setParams] = useSearchParams()
  const [held, setHeld] = useState(null)
  const [over, setOver] = useState(null)
  const depth = useRef({})
  const wanted = query.trim().toLowerCase()
  const shown = useMemo(() => jobs.filter((j) => !wanted || `${j.company} ${j.role ?? ''} ${j.location ?? ''} ${j.contact ?? ''}`.toLowerCase().includes(wanted)).sort(byCare), [jobs, wanted])
  const found = jobs.filter((j) => j.status === 'found').length
  const passed = jobs.filter((j) => j.status === 'passed').length
  const open = (id) => setParams((now) => { const next = new URLSearchParams(now); next.set('peek', `j${id}`); return next })
  const drop = (to) => {
    depth.current = {}
    setOver(null)
    if (held && !columns.find(([id]) => id === to)[1].includes(held.status)) moveJob(held.id, to)
    setHeld(null)
  }
  const beside = {
    saved: unread ? <Beside icon={icons.mail} disabled={Boolean(step)} onClick={() => startJobs(true)}>Read my job emails</Beside>
      : found > 0 && <Beside icon={icons.mail} onClick={() => set({ view: 'list', show: 'found' })}>{found} from your mail</Beside>,
    rejected: passed > 0 && <Beside onClick={() => set({ view: 'list', show: 'passed' })}>{passed} not for me</Beside>,
  }
  return (
    <main className="flex min-h-0 flex-1 flex-col max-lg:overflow-y-auto">
      <Yes jobs={jobs} onOpen={open} />
      <div className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto border-line max-lg:min-h-fit max-lg:shrink-0 max-lg:pb-28 lg:snap-none [&:not(:first-child)]:border-t">
        {columns.map(([id, stages]) => {
          const list = shown.filter((j) => stages.includes(j.status))
          const here = held && over === id && !stages.includes(held.status)
          return (
            <section
              key={id} aria-label={stageById[id].name}
              onDragEnter={() => { depth.current[id] = (depth.current[id] ?? 0) + 1; setOver(id) }} onDragLeave={() => { depth.current[id] -= 1; if (!depth.current[id]) setOver((now) => (now === id ? null : now)) }}
              onDragOver={(e) => { if (held) { e.preventDefault(); e.dataTransfer.dropEffect = 'move' } }} onDrop={(e) => { e.preventDefault(); drop(id) }}
              className={`flex w-[82vw] shrink-0 snap-center flex-col border-l border-line transition-colors first:border-l-0 sm:w-64 lg:w-auto lg:min-w-[11.5rem] lg:flex-1 ${here ? 'bg-page' : ''}`}
            >
              <h2 className="flex shrink-0 items-baseline gap-2 px-5 pt-4 pb-1.5 text-[14px] leading-5"><span className={list.length ? '' : 'text-mute'}>{stageById[id].name}</span>{list.length > 0 && <span className="text-[13px] text-mute tabular-nums">{list.length}</span>}</h2>
              <ul className="min-h-24 flex-1 px-5 pb-3 lg:overflow-y-auto">
                {here && <li aria-hidden="true" className="-mx-2 my-1 h-14 rounded-[12px] border-[1.5px] border-dashed border-[#8a8a8a]" />}
                {list.map((j) => <Row key={j.id} job={j} held={held?.id === j.id} onHold={(job) => { depth.current = {}; setHeld(job); if (!job) setOver(null) }} onOpen={() => open(j.id)} />)}
                {beside[id] && !wanted && <li className="border-t border-line first:border-t-0">{beside[id]}</li>}
              </ul>
            </section>
          )
        })}
      </div>
    </main>
  )
}
