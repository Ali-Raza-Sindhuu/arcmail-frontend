import { useState } from 'react'
import { useApp } from '../../lib/store.jsx'
import { timeOf } from '../../lib/inbox.js'
import { GmailMark, Icon, icons } from '../ui.jsx'
import Popover from './Popover.jsx'
import { Switch, primary, quiet } from './parts.jsx'

/* A normal link, because Google's login is a page of its own. */
export function ConnectGmail({ className = '' }) {
  const { user: { gmail } } = useApp()
  return <a href="/api/gmail/connect" className={`${primary} ${className}`}><GmailMark className="h-3.5 w-[18px]" />{gmail ? 'Connect Gmail again' : 'Connect Gmail'}</a>
}

export function AutoCheck() {
  const { auto, setAuto, checked } = useApp()
  const note = !auto ? 'Every 5 minutes' : !checked ? 'I am looking now' : checked.ok ? `Last check at ${timeOf(new Date(checked.at))}` : 'Failed. Next try in 30 minutes'
  return <Switch on={auto} onChange={setAuto}><span><span className="block leading-5">Check mail by itself</span><span className="block text-[13px] leading-[18px] font-normal text-mute">{note}</span></span></Switch>
}

/* Asks before it deletes anything. */
export function DisconnectGmail({ onDone }) {
  const { step, disconnect } = useApp()
  const [asking, setAsking] = useState(false)
  if (!asking) return <button type="button" disabled={Boolean(step)} onClick={() => setAsking(true)} className={quiet}>Disconnect Gmail</button>
  return (
    <div className="text-[14px] leading-5">
      <p className="mb-3 text-soft">This deletes your emails, jobs and applications in ARCMAIL, and I forget your CV. Gmail and Drive stay as they are.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => { setAsking(false); onDone?.(); disconnect() }} className={primary}>Disconnect</button>
        <button type="button" onClick={() => setAsking(false)} className={quiet}>Cancel</button>
      </div>
    </div>
  )
}

/* The white pill above the greeting. It opens the few things that can be done with the mailbox. */
export function GmailPill() {
  const { user: { gmail }, auto } = useApp()
  if (!gmail) return null
  return (
    <Popover
      label={`Gmail: ${gmail.address}`} look="flex h-8 max-w-full items-center gap-2 rounded-full bg-paper pr-2.5 pl-1.5 text-[13px] font-medium shadow-float transition-shadow hover:shadow-sheet"
      button={<><span className={`grid size-5 shrink-0 place-items-center rounded-full text-white ${gmail.active ? 'bg-ink' : 'bg-red'}`}><Icon path={gmail.active ? icons.mail : icons.alert} className="size-3" /></span><span className="truncate">{gmail.address}</span>{gmail.active && auto && <span className="text-mute max-sm:hidden">checked by itself</span>}<Icon path={icons.down} className="size-3.5 text-mute" /></>}
    >
      {(close) => (
        <div className="space-y-4 p-3">
          {gmail.active ? <AutoCheck /> : <><p className="text-[14px] leading-5 text-soft">Google ended the access</p><ConnectGmail /></>}
          <div className="border-t border-line pt-3"><DisconnectGmail onDone={close} /></div>
        </div>
      )}
    </Popover>
  )
}
