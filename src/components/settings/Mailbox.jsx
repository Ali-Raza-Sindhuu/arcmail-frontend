import { count } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import { AutoCheck, ConnectGmail, DisconnectGmail } from '../app/GmailAccount.jsx'
import { quiet } from '../app/parts.jsx'
import { GmailMark, Icon, icons } from '../ui.jsx'
import { Part, text } from './parts.jsx'

/* The mailbox, and how often the agent looks into it. */
export function Read() {
  const { user: { gmail }, emails } = useApp()
  if (!gmail) {
    return (
      <Part id="read" name="Mailbox">
        <p className={`${text} text-mute`}>Sample emails for now. With Gmail I can only read, and you can end it at any time.</p>
        <ConnectGmail className="mt-4" />
      </Part>
    )
  }
  return (
    <Part id="read" name="Mailbox">
      <div className="mt-5 flex flex-wrap items-center gap-3.5 rounded-[18px] bg-page p-3.5">
        <span className="grid size-11 shrink-0 place-items-center rounded-[13px] bg-paper"><GmailMark className="h-4 w-[21px]" /></span>
        <p className="min-w-0 flex-1 basis-40 leading-5">
          <span className="block truncate text-[15px] font-medium tracking-[-0.01em]">{gmail.address}</span>
          <span className={`mt-0.5 block text-[13px] leading-[18px] ${gmail.active ? 'text-mute' : 'text-red'}`}>{gmail.active ? `Connected, ${count(emails.filter((e) => e.read).length, 'email')} read` : 'Google ended the access'}</span>
        </p>
        {!gmail.active && <ConnectGmail />}
      </div>
      {gmail.active && <div className="mt-5"><AutoCheck /></div>}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-5">
        <p className="flex items-center gap-2 text-[13px] leading-[19px] text-mute"><Icon path={icons.lock} />Nothing in Gmail is changed or deleted</p>
        <DisconnectGmail />
      </div>
    </Part>
  )
}

/* The one permission that lets something leave. */
export function Send() {
  const { user: { gmail }, stopSending } = useApp()
  const can = gmail?.active && gmail.can_send
  return (
    <Part id="send" name="Sending" className="flex flex-col">
      <p className={`${text} mb-5 text-mute`}>
        {can ? 'Only after your click on "Approve and send".' : gmail?.active ? 'Off. You copy each reply and send it yourself.' : 'Connect Gmail first.'}
      </p>
      <div className="mt-auto">
        {can ? <button type="button" onClick={stopSending} className={quiet}>Stop sending</button>
          : gmail?.active ? <a href="/api/gmail/connect?send=true" className={quiet}><GmailMark className="h-3 w-4" />Allow sending</a>
            : <p className="flex items-center gap-2 text-[14px] leading-5 font-medium"><Icon path={icons.lock} />Sending is off</p>}
      </div>
    </Part>
  )
}
