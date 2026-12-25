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
      <Part id="read" name="I read sample emails for now">
        <p className={`${text} text-mute`}>Connect your Gmail, and I read your last 30 emails and sort them. Google asks you first. I can only read, and you can end it at any time.</p>
        <ConnectGmail className="mt-5" />
      </Part>
    )
  }
  return (
    <Part id="read" name="I read your Gmail">
      <div className="mt-5 flex flex-wrap items-center gap-3.5 rounded-[18px] bg-page p-3.5">
        <span className="grid size-11 shrink-0 place-items-center rounded-[13px] bg-paper"><GmailMark className="h-4 w-[21px]" /></span>
        <p className="min-w-0 flex-1 basis-40 leading-5">
          <span className="block truncate text-[15px] font-medium tracking-[-0.01em]">{gmail.address}</span>
          <span className={`mt-0.5 block text-[13px] leading-[18px] ${gmail.active ? 'text-mute' : 'text-ink'}`}>{gmail.active ? `Connected, ${count(emails.filter((e) => e.read).length, 'email')} read` : 'Google ended the access. Your saved emails are still here.'}</span>
        </p>
        {!gmail.active && <ConnectGmail />}
      </div>
      {gmail.active && <div className="mt-5"><AutoCheck /></div>}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-5">
        <p className="max-w-[46ch] min-w-0 text-[14px] leading-[21px] text-pretty text-mute">I never change or delete anything in Gmail.</p>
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
    <Part id="send" name="I send only what you approve" className="flex flex-col">
      <p className={`${text} mb-5 text-mute`}>
        {can ? `Your click on "Approve and send" sends a reply from ${gmail.address}. Nothing leaves without it, and no rule can do it for you.`
          : gmail?.active ? 'Now I can only read, so you copy each reply and send it yourself. With one more permission from Google, your click on "Approve" sends it.'
            : 'There is no mailbox to send from yet. Until you connect one, nothing can leave.'}
      </p>
      <div className="mt-auto">
        {can ? <button type="button" onClick={stopSending} className={quiet}>Stop sending</button>
          : gmail?.active ? <a href="/api/gmail/connect?send=true" className={quiet}><GmailMark className="h-3 w-4" />Allow sending</a>
            : <p className="flex items-center gap-2 text-[14px] leading-5 font-medium"><Icon path={icons.lock} />Sending is off</p>}
      </div>
    </Part>
  )
}
