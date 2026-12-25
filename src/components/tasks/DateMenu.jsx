import { useState } from 'react'
import { useApp } from '../../lib/store.jsx'
import { calendarFile, calendarLink, dayAfter, saveFile, wholeDay } from '../../lib/tasks.js'
import Popover, { Option } from '../app/Popover.jsx'
import { Due, primary } from '../app/parts.jsx'
import { Icon, icons } from '../ui.jsx'

const two = (n) => String(n).padStart(2, '0')
const field = 'h-10 min-w-0 flex-1 rounded-[12px] border border-edge bg-paper px-3 text-[14px] outline-none focus:border-ink max-sm:text-base'

function endOf(date) {
  const end = new Date(date)
  end.setHours(23, 59, 0, 0)
  return end
}

function Panel({ task, close }) {
  const { changeTask } = useApp()
  const { due } = task
  const [day, setDay] = useState(due ? `${due.getFullYear()}-${two(due.getMonth() + 1)}-${two(due.getDate())}` : '')
  const [time, setTime] = useState(due && !wholeDay(due) ? `${two(due.getHours())}:${two(due.getMinutes())}` : '')
  const save = (date) => { close(); changeTask(task, { deadline: date && date.toISOString() }) }
  const submit = (e) => {
    e.preventDefault()
    save(time ? new Date(`${day}T${time}`) : endOf(new Date(`${day}T00:00`)))
  }
  const ideas = [['Today', 0], ['Tomorrow', 1], ['In a week', 7]]
  return (
    <>
      <form onSubmit={submit} className="p-2.5 pb-2">
        <p className="mb-2.5 text-[14px] leading-5 font-medium">When is it due?</p>
        <div className="flex gap-1.5">{ideas.map(([name, days]) => <button key={name} type="button" onClick={() => save(endOf(dayAfter(new Date(), days)))} className="h-8 flex-1 rounded-full border border-edge text-[13px] font-medium whitespace-nowrap transition-colors hover:border-ink">{name}</button>)}</div>
        <div className="mt-2 flex gap-1.5">
          <input type="date" aria-label="Day" required value={day} onChange={(e) => setDay(e.target.value)} className={field} />
          <input type="time" aria-label="Time, can stay empty" value={time} onChange={(e) => setTime(e.target.value)} className={`${field} !flex-none w-[5.9rem]`} />
        </div>
        <button type="submit" className={`mt-2 w-full ${primary}`}>Save</button>
      </form>
      {due && (
        <div className="border-t border-line pt-1.5">
          <a href={calendarLink(task)} target="_blank" rel="noopener noreferrer" onClick={close} className="flex h-9 items-center gap-2.5 rounded-[12px] px-3 text-[14px] text-soft transition-colors hover:bg-page hover:text-ink max-sm:h-11"><Icon path={icons.open} />Add to Google Calendar</a>
          <Option onClick={() => { close(); saveFile('arcmail-task.ics', calendarFile([task]), 'text/calendar') }} icon={<Icon path={icons.calendar} />}>File for another calendar</Option>
          <Option onClick={() => save(null)} icon={<Icon path={icons.bin} />}>Take the date away</Option>
        </div>
      )}
    </>
  )
}

/* The date of a task. A click changes it, or takes it to a calendar. */
export default function DateMenu({ task }) {
  const look = task.due ? 'block rounded-[7px] transition-opacity hover:opacity-75' : 'flex h-7 items-center gap-1.5 rounded-[7px] border border-dashed border-edge px-2 text-[12px] font-medium text-mute transition-colors hover:border-ink hover:text-ink'
  return (
    <Popover align="right" label={task.due ? `Due ${task.dueWhen}. Change it` : 'Set a date'} look={look} button={task.due ? <Due email={task} className="block" /> : <><Icon path={icons.calendar} className="size-3.5" />Set a date</>}>
      {(close) => <Panel task={task} close={close} />}
    </Popover>
  )
}
