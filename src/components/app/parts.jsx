/* The building blocks of the signed-in pages. White, black and gray: black is for what can be pressed, cards are white.
   Color is a signal and nothing else: red is for now, orange is for soon. It always comes with an icon or a word.
   Pages show what to do. Explanations are folded, see Fold. */
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { closeOf, dueWhen, leftOf, levelById } from '../../lib/inbox.js'
import { ease } from '../motion.jsx'
import { Icon, icons } from '../ui.jsx'
import CategoryIcon from './CategoryIcon.jsx'

export const primary = 'inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-4.5 text-[14px] font-medium whitespace-nowrap text-white transition-[background-color,transform] hover:bg-[#2b2b2b] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40'
export const quiet = 'inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-edge bg-paper px-4 text-[14px] font-medium whitespace-nowrap transition-colors hover:border-ink disabled:pointer-events-none disabled:opacity-40'
export const card = 'min-w-0 rounded-[20px] p-5'
export const heading = 'text-[18px] leading-6 font-normal tracking-[-0.02em] text-balance'
export const title = 'text-[26px] leading-8 font-normal tracking-[-0.03em] text-balance sm:text-[30px] sm:leading-9'
/* A small heading inside a card. */
export const small = 'text-[15px] leading-6 font-normal tracking-[-0.01em]'

/* A page of cards on the grey ground, with the faint squares of the home page behind its first lines.
   It makes room for the panel at the side, so its parts look at the width of the page (@4xl) and not at the one of the screen. */
export function Page({ name, lead, chips, action, tabs, children }) {
  return (
    <main className="relative min-h-0 flex-1 overflow-y-auto px-4 pb-32 transition-[padding] duration-300 sm:px-7 lg:h-svh lg:pr-[calc(var(--side,0px)+2rem)] lg:pb-14 lg:pl-5">
      <div aria-hidden="true" className="squares pointer-events-none absolute inset-x-0 top-0 h-[20rem] [mask-image:linear-gradient(#000_30%,transparent)]" />
      <div className="relative mx-auto max-w-[82rem] lg:@container">
        {tabs}
        <header className={`flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pb-5 lg:pb-6 ${tabs ? 'pt-5' : 'pt-6 lg:pt-8'}`}>
          <div className="min-w-0">
            {chips && <div className="mb-3 flex flex-wrap gap-2">{chips}</div>}
            <h1 className={title}>{name}</h1>
            {lead && <p role="status" className="mt-1.5 max-w-[72ch] text-[14px] leading-[21px] text-pretty text-mute">{lead}</p>}
          </div>
          {action && <div className="flex flex-wrap gap-2">{action}</div>}
        </header>
        {children}
      </div>
    </main>
  )
}

/* What only some people want to read. It stays closed until somebody asks for it. */
export function Fold({ name, icon, aside, open = false, className = '', children }) {
  return (
    <details open={open} className={`group/fold ${className}`}>
      <summary className="flex min-h-10 list-none items-center gap-2.5 text-[14px] leading-5 text-soft transition-colors hover:text-ink [&::-webkit-details-marker]:hidden">
        {icon && <Icon path={icon} className="size-4" />}<span className="min-w-0">{name}</span>{aside && <span className="text-[13px] text-mute">{aside}</span>}
        <Icon path={icons.down} className="ml-auto size-4 text-mute transition-transform group-open/fold:rotate-180" />
      </summary>
      <div className="pt-2 pb-1">{children}</div>
    </details>
  )
}

/* A list with what is open beside it, in one window like the one on the home page.
   On phones the open thing covers the list, so `open` says if the user has picked something. */
export function Split({ open, detail, children }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col lg:h-svh lg:p-3">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:grid-rows-[minmax(0,1fr)] lg:rounded-[1.6rem] lg:bg-[#ebebeb] lg:shadow-sheet">
        <main className="relative flex min-h-0 flex-1 flex-col">{children}</main>
        <div className={`bg-paper lg:relative lg:z-auto lg:flex lg:min-h-0 ${open ? 'fixed inset-0 z-40 flex' : 'hidden'}`}>{detail}</div>
      </div>
    </div>
  )
}
/* The row of buttons above it. */
export const bar = 'flex h-14 shrink-0 items-center gap-0.5 border-b border-line px-3 lg:px-4'

/* The white pill with a colored dot from the top of the home page. */
export function Fact({ icon, color = 'bg-ink', children }) {
  return (
    <span className="flex h-8 items-center gap-2 rounded-full bg-paper pr-3.5 pl-1.5 text-[13px] font-medium shadow-float">
      {icon && <span className={`grid size-5 place-items-center rounded-full text-white ${color}`}><Icon path={icon} className="size-3" /></span>}{children}
    </span>
  )
}

const chip = 'inline-flex shrink-0 items-center gap-1 rounded-[8px] px-2 py-0.5 text-[12px] leading-[18px] font-medium whitespace-nowrap'
const signs = { Critical: icons.bang, High: icons.up }
export function Level({ level, className = '' }) {
  return <span className={`${chip} ${levelById[level].tag} ${className}`}>{signs[level] && <Icon path={signs[level]} className="size-3 [stroke-width:2.6]" />}{level}</span>
}

/* The time, again every half minute, so "2 h left" stays true while a page is open. */
export function useNow() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(timer)
  }, [])
  return now
}

const hot = { over: 'bg-red text-white', hot: 'bg-red text-white', now: 'bg-red-tint text-red', soon: 'bg-amber-tint text-amber' }
/* The time that is left. The closer it is, the stronger its color. `email` can be a task as well. On a colored box, `raised` makes the pale ones white. */
export function Due({ email, raised = false, className = '' }) {
  const now = useNow()
  if (!email.deadline || email.done) return null
  const close = closeOf(email.deadline, now)
  const asks = email.needs_action !== false
  // An old date in an email that wants nothing says nothing.
  if (close === 'over' && !asks) return null
  return <span title={`Due ${dueWhen(email.deadline)}`} className={`${chip} tabular-nums ${(asks && hot[close]) || 'bg-ink/[0.07] text-soft'} ${raised && !(asks && (close === 'over' || close === 'hot')) ? '!bg-paper' : ''} ${className}`}><Icon path={icons.clock} className="size-3.5" />{leftOf(email.deadline, now)}</span>
}

/* Small marks for a line in a list. The words are there for a cursor and for screen readers. */
export function Marks({ email }) {
  return (
    <>
      {email.warning && <span className={`${chip} bg-red-tint text-red`}><Icon path={icons.alert} className="size-3.5" />Trick?</span>}
      {(email.draft || email.reply?.status === 'waiting') && !email.done && <span title="Reply ready" className="grid size-[22px] shrink-0 place-items-center rounded-[8px] bg-ink/[0.07] text-soft"><Icon path={icons.pen} className="size-3.5" /><span className="sr-only">Reply ready</span></span>}
    </>
  )
}

export function GroupChip({ group, short = false, className = '' }) {
  return (
    <span className={`inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] leading-4 font-medium ${group.look.chip} ${className}`}>
      <CategoryIcon name={group.icon} className="size-3.5" /><span className="truncate">{short ? group.name : group.path}</span>
    </span>
  )
}

/* The box that ticks an email off. */
export function Check({ email, onDone, className = '' }) {
  return (
    <button type="button" aria-label={`${email.done ? 'Move back' : 'Mark done'}: ${email.subject}`} title={email.done ? 'Move back' : 'Mark done'} onClick={onDone} className={`group/check grid size-10 shrink-0 place-items-center ${className}`}>
      <span className={`grid size-[22px] place-items-center rounded-[7px] border-[1.5px] transition-colors ${email.done ? 'border-ink bg-ink text-white' : 'border-[#8a8a8a] text-transparent group-hover/check:border-ink group-hover/check:bg-ink group-hover/check:text-white'}`}><Icon path={icons.check} className="size-3.5" /></span>
    </button>
  )
}

export function Search({ value, onChange, label, inputRef, hint, className = '' }) {
  return (
    <label className={`relative block ${className}`}>
      <span className="sr-only">{label}</span>
      <Icon path={icons.search} className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-mute" />
      <input ref={inputRef} type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} className="h-10 w-full rounded-full border border-transparent bg-paper pr-10 pl-10 text-[14px] shadow-[0_1px_2px_rgb(15_15_15/0.08)] outline-none placeholder:text-mute focus:border-ink max-lg:text-base [&::-webkit-search-cancel-button]:hidden" />
      {value
        ? <button type="button" aria-label="Clear" onClick={() => onChange('')} className="absolute top-1/2 right-1.5 grid size-7 -translate-y-1/2 place-items-center rounded-full text-mute hover:bg-page hover:text-ink"><Icon path={icons.close} className="size-3.5" /></button>
        : hint && <kbd className="absolute top-1/2 right-3 -translate-y-1/2 rounded-[6px] bg-page px-1.5 py-0.5 font-sans text-[12px] leading-4 text-mute max-lg:hidden">{hint}</kbd>}
    </label>
  )
}

export function Switch({ on, onChange, label, title: hint, children }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} title={hint} className="group/switch inline-flex items-center gap-2.5 text-left text-[14px] font-medium">
      <span className={`flex h-6 w-10 shrink-0 rounded-full p-0.5 transition-colors ${on ? 'bg-ink' : 'bg-[#b4b4b4] group-hover/switch:bg-[#8f8f8f]'}`}><span className={`size-5 rounded-full bg-white transition-transform ${on ? 'translate-x-4' : ''}`} /></span>
      {children}
    </button>
  )
}

export function Progress({ step, label, track = 'bg-well', className = 'mt-4' }) {
  if (!step?.total || !['understand', 'jobs_read', 'look_read'].includes(step.step)) return null
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={step.total} aria-valuenow={step.done} className={`h-1.5 overflow-hidden rounded-full ${track} ${className}`}>
      <div className="h-full rounded-full bg-ink transition-[width] duration-500" style={{ width: `${(step.done / step.total) * 100}%` }} />
    </div>
  )
}

/* A number that rolls to its new value, as in the sorting picture of the home page. */
export function Rolling({ value, className = '' }) {
  return (
    <span className={`relative -mr-[0.08em] inline-block overflow-hidden pr-[0.08em] ${className}`}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span key={value} initial={{ y: '90%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-90%', opacity: 0 }} transition={{ duration: 0.4, ease }} className="inline-block">{value}</motion.span>
      </AnimatePresence>
    </span>
  )
}

export const Nothing = ({ children, className = '' }) => <p className={`grid flex-1 place-items-center py-8 text-center text-[14px] leading-[21px] text-pretty text-mute ${className}`}>{children}</p>
