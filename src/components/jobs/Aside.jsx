import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { count, when } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import Sheet from '../app/Sheet.jsx'
import { quiet } from '../app/parts.jsx'
import { GmailMark, Icon, icons } from '../ui.jsx'

/* Job emails the guard has kept away from the agent, and why. Shows nothing if there are none. */
export default function Aside() {
  const { step, startJobs } = useApp()
  const [list, setList] = useState([])
  const [open, setOpen] = useState(false)
  // They change only when the agent has read.
  const resting = !step
  useEffect(() => { if (resting) api('/jobs/aside').then(setList, () => {}) }, [resting])
  if (!list.length) return null
  const again = list.some((e) => !e.problem)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`${quiet} !h-9 !text-[13px]`}><Icon path={icons.shield} />{count(list.length, 'email')} set aside</button>
      {open && (
        <Sheet title="Set aside" onClose={() => setOpen(false)} footer={again && <button type="button" onClick={() => { setOpen(false); startJobs() }} className={quiet}><Icon path={icons.refresh} />Try again</button>}>
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-1 pb-8">
            <p className="text-[14px] leading-[21px] text-pretty text-mute">I did not read these, so nothing wrong gets into your list.</p>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {list.map((e) => (
                <li key={e.id} className="py-3.5 text-[14px] leading-5">
                  <p className="flex justify-between gap-3 text-[13px] leading-[18px] text-mute"><span className="truncate">{e.sender}</span><time dateTime={e.received_at} className="shrink-0">{when(e.received_at)}</time></p>
                  <p className="mt-0.5 font-medium break-words">{e.subject}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] leading-[18px]">
                    <span className="inline-flex items-center gap-1.5 text-soft"><Icon path={icons.alert} className="size-3.5" />{e.problem ?? 'I could not read it this time.'}</span>
                    {e.url && <a href={e.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-mute transition-colors hover:text-ink"><GmailMark className="h-2.5 w-3.5" />Open in Gmail</a>}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Sheet>
      )}
    </>
  )
}
