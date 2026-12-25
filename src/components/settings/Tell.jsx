import { useState } from 'react'
import { askPermission, permission, tell } from '../../lib/notices.js'
import { useApp } from '../../lib/store.jsx'
import { quiet } from '../app/parts.jsx'
import { Icon, icons } from '../ui.jsx'
import { Part, Toggle, text, useSaving } from './parts.jsx'

const kinds = [
  { id: 'critical', name: 'A critical email comes in' },
  { id: 'replies', name: 'A reply waits for my OK' },
  { id: 'jobs', name: 'There is news about a job' },
]

/* Messages of the browser. It asks the user itself, and only after a click here. */
export default function Tell() {
  const { user: { gmail, preferences }, auto, setAuto } = useApp()
  const [saved, save] = useSaving()
  const [allowed, setAllowed] = useState(permission)
  const [hint, setHint] = useState('')
  const { notify } = preferences
  const allow = async () => {
    const answer = await askPermission()
    setAllowed(answer)
    // Without a choice nothing would ever come, so it starts with the most important one.
    if (answer === 'granted' && !notify.length) save({ notify: ['critical'] })
  }
  const test = () => setHint(tell({ title: 'ARCMAIL', body: 'This is how I tell you about new emails.' }) ? 'Sent' : 'This browser cannot show messages')
  return (
    <Part id="tell" name="Messages" saved={saved} className="flex flex-col">
      <p className={`${text} text-mute`}>Works while ARCMAIL is open in a tab.</p>
      {allowed === 'granted' ? (
        <>
          <ul className="mt-5 space-y-3.5">
            {kinds.map((k) => <li key={k.id}><Toggle on={notify.includes(k.id)} onChange={(on) => save({ notify: on ? [...notify, k.id] : notify.filter((n) => n !== k.id) })}>{k.name}</Toggle></li>)}
          </ul>
          {gmail?.active && !auto && (
            <p className="mt-4 rounded-[16px] bg-well p-4 text-[14px] leading-[21px] text-ink">Checking is off, so nothing comes. <button type="button" onClick={() => setAuto(true)} className="font-medium underline underline-offset-4">Turn it on</button></p>
          )}
          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5"><button type="button" onClick={test} className={quiet}><Icon path={icons.bell} />Test</button>{hint && <p role="status" className="min-w-0 flex-1 basis-40 text-[13px] leading-[18px] text-mute">{hint}</p>}</div>
        </>
      ) : allowed === 'default' ? <div className="mt-auto pt-5"><button type="button" onClick={allow} className={quiet}><Icon path={icons.bell} />Allow messages</button></div>
        : <p className="mt-4 rounded-[16px] bg-page p-4 text-[14px] leading-[21px] text-soft">{allowed === 'denied' ? 'Your browser blocks them. Allow them beside the address of this page.' : 'This browser cannot show messages.'}</p>}
    </Part>
  )
}
