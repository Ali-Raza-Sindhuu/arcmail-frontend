import { motion, useReducedMotion } from 'motion/react'
import { actions, conditions, partsOf } from '../../lib/rules.js'
import { useApp } from '../../lib/store.jsx'
import CategoryIcon from '../app/CategoryIcon.jsx'
import { Icon, icons } from '../ui.jsx'

/* One condition or action. What happens then has the darker frame. */
function Part({ part, dark, off }) {
  const { shelf } = useApp()
  const group = part.id === 'category_id' && shelf.byId[part.value]
  const missing = part.id === 'category_id' && !group
  return (
    <span title={part.text} className={`inline-flex max-w-full min-w-0 items-center gap-2 rounded-[11px] py-1.5 pr-3 pl-1.5 text-[14px] leading-5 font-medium transition-colors ${missing ? 'bg-well text-ink' : `bg-paper ring-1 ${dark && !off ? 'ring-ink' : 'ring-edge'} ${off ? 'text-mute' : ''}`}`}>
      <span className={`grid size-6 shrink-0 place-items-center rounded-[7px] ${group ? group.look.chip : missing ? '' : 'bg-well text-soft'}`}>
        {group ? <CategoryIcon name={group.icon} className="size-3.5" /> : <Icon path={missing ? icons.alert : icons[part.icon]} className="size-3.5" />}
      </span>
      <span className="line-clamp-3 min-w-0">{part.text}</span>
    </span>
  )
}

/* The line between the two halves of a rule, with an email that runs along it while the cursor is over the rule. */
export function Line({ down, off, second, className = '' }) {
  const calm = useReducedMotion()
  const dot = `absolute size-[7px] rounded-full border-[1.5px] bg-paper ${off ? 'border-[#b4b4b4]' : 'border-[#8a8a8a]'}`
  const stroke = off ? 'border-dashed border-[#b4b4b4]' : 'border-[#8a8a8a]'
  if (down) {
    return (
      <span aria-hidden="true" className={`relative block h-7 w-0 ${className}`}>
        <span className={`absolute inset-y-0 -left-px border-l-[1.5px] ${stroke}`} /><span className={`${dot} -top-1 -left-1`} /><span className={`${dot} -bottom-1 -left-1`} />
      </span>
    )
  }
  return (
    <span aria-hidden="true" className={`relative block h-0 ${className}`}>
      <span className={`absolute inset-x-0 -top-px border-t-[1.5px] ${stroke}`} /><span className={`${dot} -top-1 -left-1`} /><span className={`${dot} -top-1 -right-1`} />
      {!off && !calm && <motion.span variants={{ rest: { left: '-4px', opacity: 0 }, go: { left: ['-4px', 'calc(100% - 4px)'], opacity: [1, 1, 0], transition: { duration: second ? 0.35 : 0.6, delay: second ? 0.7 : 0, ease: 'easeInOut' } } }} className="absolute -top-[5px] size-[9px] rounded-full bg-ink" />}
    </span>
  )
}

/* A rule as the way an email takes: what it must be like, and what happens to it then. `down` is for narrow places. */
export default function Track({ rule, off = false, down = false }) {
  const { shelf } = useApp()
  const when = partsOf(conditions, rule.conditions, shelf)
  const then = partsOf(actions, rule.actions, shelf)
  const list = 'flex flex-wrap items-center gap-1.5'
  // What does not fit on one line stands below each other, so the line reaches it.
  const tall = !down && when.reduce((n, part) => n + part.text.length + 6, 0) > 52
  return (
    <div className={down ? '' : 'grid items-center md:grid-cols-[minmax(0,1fr)_4.5rem_minmax(0,1fr)]'}>
      <div className="flex min-w-0 items-center">
        {!down && <><span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-[11px] bg-page max-md:hidden ${off ? 'text-mute' : 'text-soft'}`}><Icon path={icons.mail} /></span><Line off={off} className="mx-2.5 min-w-6 flex-1 max-md:hidden" /></>}
        <ul aria-label="When" className={`${list} min-w-0 ${down ? '' : tall ? 'md:max-w-[78%] md:flex-col md:items-end' : 'md:shrink-0'}`}>
          {when.map((part, i) => <li key={part.id} className="flex max-w-full items-center gap-1.5">{i > 0 && <span className="text-[13px] text-mute">and</span>}<Part part={part} off={off} /></li>)}
        </ul>
      </div>
      <Line down off={off} className={`my-2 ml-[1.1rem] ${down ? '' : 'md:hidden'}`} />
      {!down && <Line second off={off} className="mx-2.5 max-md:hidden" />}
      <ul aria-label="Then" className={list}>{then.map((part) => <li key={part.id} className="flex max-w-full"><Part part={part} dark off={off} /></li>)}</ul>
    </div>
  )
}
