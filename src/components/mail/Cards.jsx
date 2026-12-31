import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { count } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import Avatar from '../app/Avatar.jsx'
import CategoryIcon from '../app/CategoryIcon.jsx'
import { Open } from '../app/Open.jsx'
import { Check, Due, Marks } from '../app/parts.jsx'
import { ease } from '../motion.jsx'
import { Icon, icons } from '../ui.jsx'

const spring = { type: 'spring', stiffness: 420, damping: 38 }
const pull = (email, onHold) => ({
  draggable: true, onDragEnd: () => onHold(null),
  onDragStart: (e) => { e.stopPropagation(); e.dataTransfer.setData('text/plain', String(email.id)); e.dataTransfer.effectAllowed = 'move'; onHold(email) },
})

/* An email that wants something: who, what to do, and the time that is left. */
export function Card({ email, by, held, onHold }) {
  const { change } = useApp()
  return (
    <motion.li layout="position" exit={{ opacity: 0, scale: 0.96 }} transition={spring}>
      <div {...pull(email, onHold)} className={`relative cursor-grab rounded-[14px] border border-line bg-paper p-3 pb-2 transition-[border-color,box-shadow,opacity] hover:border-edge hover:shadow-float active:cursor-grabbing ${held ? 'opacity-40' : ''}`}>
        <p className="flex items-center gap-2 text-[12px] leading-5 text-mute"><Avatar name={email.sender} className="size-5 rounded-[6px] text-[11px]" /><span className="min-w-0 flex-1 truncate">{email.sender}</span><span className="shrink-0 tabular-nums">{email.time}</span></p>
        <Open draggable={false} to={`/inbox?email=${email.id}`} title={email.subject} className="mt-2 line-clamp-3 text-[14px] leading-5 text-pretty after:absolute after:inset-0 after:rounded-[14px]">{email.todo ?? email.subject}</Open>
        <div className="mt-1.5 flex items-center gap-1.5">
          <Due email={email} /><Marks email={email} />
          {email.group && <span title={email.group.path} className="flex min-w-0 items-center gap-1.5 text-[12px] leading-[18px] text-mute">{by === 'level' && <CategoryIcon name={email.group.icon} className="size-3.5" />}{!email.deadline && !email.warning && <span className="truncate">{by === 'level' ? email.group.main.name : email.group.name}</span>}</span>}
          <Check email={email} onDone={() => change(email.id, { done: !email.done })} className="relative z-10 -mr-2 ml-auto !size-9" />
        </div>
      </div>
    </motion.li>
  )
}

/* An email that wants nothing takes one line. */
export function Line({ email, held, onHold, alone = false }) {
  const { change } = useApp()
  return (
    <motion.li layout="position" exit={{ opacity: 0 }} transition={spring}>
      <div {...pull(email, onHold)} className={`relative flex cursor-grab items-center gap-2 pr-1 pl-3 transition-[background-color,border-color,opacity] active:cursor-grabbing ${alone ? 'rounded-[14px] border border-line hover:border-edge' : 'border-t border-line hover:bg-page'} ${held ? 'opacity-40' : ''}`}>
        <Avatar name={email.sender} className="size-5 rounded-[6px] text-[11px]" />
        <Open draggable={false} to={`/inbox?email=${email.id}`} title={`${email.sender}: ${email.subject}`} className={`min-w-0 flex-1 truncate py-2.5 text-[13px] leading-5 after:absolute after:inset-0 ${email.done ? 'text-mute line-through decoration-edge' : 'text-soft'}`}>{email.subject}</Open>
        <Check email={email} onDone={() => change(email.id, { done: !email.done })} className="relative z-10 !size-9" />
      </div>
    </motion.li>
  )
}

/* Many emails that can wait lie on one pile. A click opens it, and one more ticks off all of it. */
export function Pile({ name, icon, emails, held, onHold }) {
  const { changeAll } = useApp()
  const [open, setOpen] = useState(false)
  const senders = [...new Map(emails.map((e) => [e.sender, e])).values()]
  return (
    <motion.li layout="position" exit={{ opacity: 0, scale: 0.96 }} transition={spring} className="relative pb-2">
      {!open && <><span aria-hidden="true" className="absolute inset-x-4 bottom-0 h-6 rounded-[12px] border border-line bg-paper" /><span aria-hidden="true" className="absolute inset-x-2 bottom-1 h-6 rounded-[13px] border border-line bg-paper" /></>}
      <div className={`relative overflow-hidden rounded-[14px] border bg-paper transition-colors ${open ? 'border-edge' : 'border-line hover:border-edge'}`}>
        <div className="relative flex items-center">
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="min-w-0 flex-1 p-3 pr-0 text-left">
            <span className="flex items-center gap-2 text-[14px] leading-5">{icon ? <CategoryIcon name={icon} className="size-4 text-mute" /> : <Icon path={icons.inbox} className="size-4 text-mute" />}<span className="truncate">{name}</span><span className="text-[13px] text-mute tabular-nums">{emails.length}</span><Icon path={icons.down} className={`size-3.5 text-mute transition-transform ${open ? 'rotate-180' : ''}`} /></span>
            {!open && <span aria-hidden="true" className="mt-2 flex -space-x-1">{senders.slice(0, 5).map((e) => <span key={e.id} className="rounded-[7px] bg-paper p-px"><Avatar name={e.sender} className="size-5 rounded-[6px] text-[11px]" /></span>)}{senders.length > 5 && <span className="pl-2.5 text-[12px] leading-[22px] text-mute">+{senders.length - 5}</span>}</span>}
          </button>
          <button type="button" onClick={() => changeAll(emails.map((e) => e.id), true)} aria-label={`Mark all done: ${name}, ${count(emails.length, 'email')}`} title="Mark all done" className="m-1 grid size-9 shrink-0 place-items-center self-start rounded-[10px] text-mute transition-colors hover:bg-page hover:text-ink"><Icon path="M2.5 12.5 7 17l9.5-9.5M12 16l1 1 9-9.5" className="size-[18px]" /></button>
        </div>
        <AnimatePresence initial={false}>
          {open && <motion.ul initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.25, ease }} className="overflow-hidden">{emails.map((e) => <Line key={e.id} email={e} held={held?.id === e.id} onHold={onHold} />)}</motion.ul>}
        </AnimatePresence>
      </div>
    </motion.li>
  )
}
