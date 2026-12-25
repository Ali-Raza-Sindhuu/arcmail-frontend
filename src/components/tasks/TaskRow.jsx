import { motion } from 'motion/react'
import { heatOf, when } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import Avatar from '../app/Avatar.jsx'
import { Open } from '../app/Open.jsx'
import { Check, Level, Marks } from '../app/parts.jsx'
import { ease } from '../motion.jsx'
import DateMenu from './DateMenu.jsx'

/* One task: who it is for, what to do, and the time that is left. It opens beside the list. */
export default function TaskRow({ task }) {
  const { changeTask } = useApp()
  return (
    <motion.li layout="position" exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.28, ease }} className="relative flex items-center rounded-[14px] transition-colors hover:bg-page has-[[aria-expanded=true]]:z-20 has-[[aria-expanded=true]]:bg-page">
      <Check email={task} onDone={() => changeTask(task, { done: !task.done })} />
      <div className="flex min-h-14 min-w-0 flex-1 items-center gap-3 py-2 pr-2.5 pl-1">
        <Avatar name={task.sender} heat={task.due ? null : heatOf(task)} className="size-8 rounded-[9px] text-[13px]" />
        <Open to={task.to} title={task.subject} className="min-w-0 flex-1 after:absolute after:inset-y-0 after:right-0 after:left-10 after:rounded-[14px]">
          <span className={`line-clamp-2 text-[14px] leading-5 ${task.done ? 'text-mute line-through decoration-edge' : ''}`}>{task.title}</span>
          <span className="block truncate text-[12px] leading-4 text-mute">{task.sender}</span>
        </Open>
        <div className="relative z-10 flex shrink-0 items-center gap-1.5">
          {task.done ? <span className="text-[13px] text-mute">{when(task.doneAt)}</span> : <><Marks email={task} />{task.level === 'Critical' && !task.due && <Level level="Critical" />}<DateMenu task={task} /></>}
        </div>
      </div>
    </motion.li>
  )
}
