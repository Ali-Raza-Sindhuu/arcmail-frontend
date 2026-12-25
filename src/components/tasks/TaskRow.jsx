import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { when } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import CategoryIcon from '../app/CategoryIcon.jsx'
import { Check, Level } from '../app/parts.jsx'
import { ease } from '../motion.jsx'
import { Icon, icons } from '../ui.jsx'
import DateMenu from './DateMenu.jsx'

/* One task with the email it came from. */
export default function TaskRow({ task }) {
  const { changeTask } = useApp()
  const { reply } = task
  return (
    <motion.li layout="position" exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.28, ease }} className="relative flex items-start rounded-[14px] transition-colors hover:bg-page has-[[aria-expanded=true]]:z-20 has-[[aria-expanded=true]]:bg-page">
      <Check email={task} onDone={() => changeTask(task, { done: !task.done })} className="mt-1" />
      <div className="flex min-w-0 flex-1 gap-x-3 gap-y-1.5 py-2.5 pr-2.5 pl-0.5 max-sm:flex-col sm:items-center">
        <div className="min-w-0 flex-1">
          <Link to={task.to} className={`block text-[14px] leading-5 font-medium text-pretty after:absolute after:inset-y-0 after:right-0 after:left-10 after:rounded-[14px] ${task.done ? 'text-mute line-through decoration-edge' : ''}`}>{task.title}</Link>
          <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[13px] leading-[17px] text-mute">
            <CategoryIcon name={task.icon} className="size-3.5" /><span className="truncate">{task.kind === 'apply' ? `You saved it. ${task.job.fit ? `${task.job.fit.words}${task.job.score === null ? '' : `, ${task.job.score}%`}` : ''}` : `${task.sender}${task.kind === 'job' ? `, ${task.subject}` : ''}`}</span>
          </p>
        </div>
        <div className="relative z-10 flex shrink-0 flex-wrap items-center gap-1.5">
          {task.done ? <span className="text-[13px] text-mute">{task.answered ? 'You answered in Gmail' : reply?.status === 'sent' ? 'Reply sent' : 'Done'} {when(task.doneAt)}</span> : (
            <>
              {reply?.status === 'waiting' && <Link to={`/replies?open=e${task.id}`} className="flex items-center gap-1 rounded-[7px] bg-well px-2 py-0.5 text-[12px] leading-[18px] font-medium text-ink transition-opacity hover:opacity-75"><Icon path={icons.pen} className="size-3" />Reply ready</Link>}
              {task.level === 'Critical' && !task.due && <Level level="Critical" />}
              <DateMenu task={task} />
            </>
          )}
        </div>
      </div>
    </motion.li>
  )
}
