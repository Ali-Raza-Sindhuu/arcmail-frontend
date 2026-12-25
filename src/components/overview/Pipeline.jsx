import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { inGroup } from '../../lib/categories.js'
import { stationOf } from '../../lib/steps.js'
import { useApp } from '../../lib/store.jsx'
import Avatar from '../app/Avatar.jsx'
import { GmailMark, Icon, icons } from '../ui.jsx'
import { Rolling } from '../app/parts.jsx'

const GAP = 36
const DROP = 28

/* The line between two stations. The one that leads to the working station carries emails. On smaller screens the stations stand in rows, so the line is straight there. */
function Wire({ down, state, className = '' }) {
  const calm = useReducedMotion()
  const path = down ? `M0 4C${GAP / 2} 4 ${GAP / 2} ${DROP + 4} ${GAP} ${DROP + 4}` : `M0 ${DROP + 4}C${GAP / 2} ${DROP + 4} ${GAP / 2} 4 ${GAP} 4`
  const line = `transition-colors duration-500 ${state === 'rest' ? 'stroke-[#a8a8a8]' : state === 'ahead' ? 'stroke-edge' : 'stroke-ink'}`
  const end = 'fill-paper stroke-[#8a8a8a]'
  return (
    <>
      <svg aria-hidden="true" width={GAP} height={DROP + 8} viewBox={`0 0 ${GAP} ${DROP + 8}`} fill="none" className={`absolute left-full z-10 overflow-visible hidden @4xl:block ${down ? 'top-[calc(50%-4px)]' : 'bottom-[calc(50%-4px)]'}`}>
        <path d={path} strokeWidth="1.5" className={line} />
        <circle cx="0" cy={down ? 4 : DROP + 4} r="3.5" className={end} strokeWidth="1.5" /><circle cx={GAP} cy={down ? DROP + 4 : 4} r="3.5" className={end} strokeWidth="1.5" />
        {state === 'here' && !calm && [0, 0.55].map((delay) => <circle key={delay} r="4" className="fill-ink"><animateMotion dur="1.1s" begin={`${delay}s`} repeatCount="indefinite" path={path} /></circle>)}
      </svg>
      <svg aria-hidden="true" width="20" height="8" viewBox="0 0 20 8" className={`absolute top-[calc(50%-4px)] left-full z-10 overflow-visible @4xl:hidden ${className}`}>
        <path d="M0 4H20" strokeWidth="1.5" className={line} /><circle cx="0" cy="4" r="3" className={end} strokeWidth="1.5" /><circle cx="20" cy="4" r="3" className={end} strokeWidth="1.5" />
      </svg>
    </>
  )
}

/* The way of an email from Gmail to the user. At rest it shows what each station found; while the agent works, where it is. */
export default function Pipeline() {
  const { user, emails, tasks, shelf, step } = useApp()
  const read = emails.filter((e) => e.read)
  const open = read.filter((e) => !e.done)
  const started = read.length > 0

  // A short break of the AI plan belongs to the station before it.
  const last = useRef('mail')
  const now = step && !step.step.startsWith('jobs') ? stationOf[step.step] ?? last.current : null
  useEffect(() => { if (now) last.current = now }, [now])

  const tricks = read.filter((e) => e.warning).length
  const used = shelf.mains.filter((g) => read.some(inGroup(g))).length
  const critical = open.filter((e) => e.level === 'Critical').length
  const replies = open.filter((e) => e.draft).length
  const stations = [
    { id: 'mail', to: '/inbox', name: user.gmail ? 'Gmail' : 'Samples', icon: user.gmail ? <GmailMark className="h-3 w-4" /> : <Icon path={icons.mail} />, value: emails.length, what: emails.length === 1 ? 'email' : 'emails', plan: '30 emails' },
    { id: 'guard', to: '/inbox?status=warning', name: 'Guard', icon: <Icon path={icons.shield} />, hot: tricks > 0, value: tricks, what: tricks === 1 ? 'trick found' : 'tricks found', plan: 'Finds tricks' },
    { id: 'sort', to: '/categories', name: 'Sort', icon: <Icon path={icons.folder} />, value: used, what: used === 1 ? 'category' : 'categories', plan: 'Categories' },
    { id: 'rank', to: '/inbox?status=now', name: 'Rank', icon: <Icon path={icons.rank} />, hot: critical > 0, value: critical, what: 'critical', plan: 'What is urgent' },
    { id: 'write', to: '/inbox?status=reply', name: 'Write', icon: <Icon path={icons.pen} />, value: replies, what: replies === 1 ? 'reply ready' : 'replies ready', plan: 'Replies' },
    { id: 'you', to: '/tasks', name: 'You', icon: null, value: tasks.length, what: tasks.length === 1 ? 'thing to do' : 'things to do', plan: 'You decide' },
  ]
  const at = stations.findIndex((s) => s.id === now)
  const stateOf = (i) => (at < 0 ? 'rest' : i < at ? 'passed' : i === at ? 'here' : 'ahead')

  return (
    <ol aria-label="How your emails are handled" className="grid grid-cols-3 gap-x-5 gap-y-4 @4xl:grid-cols-6 @4xl:gap-[36px] @4xl:pb-7">
      {stations.map((s, i) => {
        const state = stateOf(i)
        return (
          <li key={s.id} style={{ zIndex: stations.length - i }} aria-current={state === 'here' ? 'step' : undefined} className="relative @4xl:even:translate-y-7">
            <Link to={s.to} className={`relative flex h-full flex-col rounded-[16px] border bg-paper p-3 transition-[opacity,border-color] duration-500 hover:border-ink ${state === 'here' ? 'border-ink ring-1 ring-ink' : 'border-line'} ${state === 'ahead' ? 'opacity-50' : ''}`}>
              <span className="flex items-center gap-2 text-[14px] leading-5">
                {s.icon ? <span className={`grid size-7 shrink-0 place-items-center rounded-[9px] max-sm:size-6 ${started && s.hot ? 'bg-red-tint text-red' : 'bg-well text-soft'}`}>{s.icon}</span> : <Avatar name={user.name} className="size-7 rounded-[9px] text-[13px] max-sm:size-6" />}<span className={`truncate ${started ? 'max-sm:sr-only' : ''}`}>{s.name}</span>
                {/* On phones the icon stands for the name, so the number can stand beside it. */}
                {started && <span aria-hidden="true" className={`text-[18px] tracking-[-0.03em] sm:hidden ${s.hot ? 'text-red' : ''}`}>{s.value}</span>}
              </span>
              {started
                ? <span className="mt-2 flex flex-wrap items-baseline gap-x-1.5 max-sm:relative max-sm:mt-1.5"><Rolling value={s.value} className={`text-[20px] leading-7 tracking-[-0.03em] max-sm:sr-only ${s.hot ? 'text-red' : ''}`} /><span className="text-[13px] leading-[18px] text-mute">{s.what}</span></span>
                : <span className="mt-2 text-[13px] leading-[18px] text-pretty text-mute">{s.plan}</span>}
              {state === 'here' && step.total > 0 && step.done !== undefined && (
                <motion.span aria-hidden="true" className="absolute inset-x-3 bottom-1 h-0.5 origin-left rounded-full bg-ink" initial={{ scaleX: 0 }} animate={{ scaleX: step.done / step.total }} transition={{ duration: 0.5 }} />
              )}
            </Link>
            {/* On phones there are two rows, so the third station has no line to its right. */}
            {i < stations.length - 1 && <Wire down={i % 2 === 0} state={at < 0 ? 'rest' : stateOf(i + 1)} className={i === 2 ? 'hidden' : ''} />}
          </li>
        )
      })}
    </ol>
  )
}
