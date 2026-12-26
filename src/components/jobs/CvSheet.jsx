import { useState } from 'react'
import { count, when } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import { ConnectGmail } from '../app/GmailAccount.jsx'
import Sheet from '../app/Sheet.jsx'
import { Fold, Switch, primary, quiet } from '../app/parts.jsx'
import { DriveMark, Icon, icons } from '../ui.jsx'
import { BlankCv } from './CvPaper.jsx'

const rules = [
  [icons.file, 'I see only the CV you pick, no other file'],
  [icons.folder, 'New CVs go into the folder "ARCMAIL CVs"'],
  [icons.shield, 'I never change or delete your own files'],
  [icons.lock, 'You can end it at any time'],
]
const Rules = () => <ul className="space-y-3 text-[14px] leading-5 text-soft">{rules.map(([icon, text]) => <li key={text} className="flex items-center gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-page"><Icon path={icon} /></span>{text}</li>)}</ul>

const row = 'flex min-h-14 items-center gap-3 py-2.5 text-[14px] leading-5'

/* The main CV in Google Drive. Every new CV is made from it. */
export default function CvSheet({ onClose }) {
  const { user: { gmail, drive, preferences }, saveSettings, readingCv, readCv, dropCv } = useApp()
  const [asking, setAsking] = useState(false)
  const pick = (name) => <a href="/api/drive/connect" className={primary}><DriveMark />{name}</a>

  if (!gmail || !drive) {
    return (
      <Sheet title="Your CV" onClose={onClose} footer={gmail ? pick('Pick it in Google Drive') : <ConnectGmail />}>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-1 pb-8">
          <div aria-hidden="true" className="mb-7 h-44 overflow-hidden rounded-[18px] bg-page px-12 pt-8"><BlankCv still /></div>
          <h3 className="text-[18px] leading-6 tracking-[-0.02em] text-balance">{gmail ? 'One CV is enough' : 'You see a sample CV for now'}</h3>
          <p className="mt-1.5 mb-6 text-[14px] leading-[21px] text-pretty text-mute">{gmail ? 'Pick your main CV. I make a fitting one for each job, only with facts that are in it.' : 'Connect Gmail first, then pick your own CV in Google Drive.'}</p>
          {gmail && <Rules />}
        </div>
      </Sheet>
    )
  }
  return (
    <Sheet title="Your CV" onClose={onClose}>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-1 pb-8">
        <section className="rounded-[18px] bg-page p-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-[13px] bg-paper"><DriveMark className="size-5" /></span>
            <div className="min-w-0 flex-1"><p className="truncate text-[15px] leading-5 font-medium">{drive.file_name}</p><p role="status" className={`text-[13px] leading-[18px] ${drive.active ? 'text-mute' : 'text-red'}`}>{!drive.active ? 'Google ended the access' : readingCv ? 'I am reading it' : drive.read_at ? `Read ${when(drive.read_at)}, ${count(drive.cv.skills.length, 'skill')}` : 'Not read yet'}</p></div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {drive.active ? <button type="button" disabled={readingCv} onClick={readCv} className={drive.read_at ? quiet : primary}><Icon path={icons.refresh} className={`size-4 ${readingCv ? 'animate-spin' : ''}`} />{drive.read_at ? 'Read again' : 'Read it now'}</button> : pick('Connect again')}
            {drive.active && <a href="/api/drive/connect" className={quiet}>Pick another</a>}
          </div>
        </section>
        <div className="mt-4 divide-y divide-line border-b border-line">
          {drive.file_url && <a href={drive.file_url} target="_blank" rel="noopener noreferrer" className={`${row} font-medium underline-offset-4 hover:underline`}><Icon path={icons.file} />Open my CV<Icon path={icons.open} className="ml-auto size-4 text-mute" /></a>}
          {drive.folder_url && <a href={drive.folder_url} target="_blank" rel="noopener noreferrer" className={`${row} font-medium underline-offset-4 hover:underline`}><Icon path={icons.folder} />The CVs I made for jobs<Icon path={icons.open} className="ml-auto size-4 text-mute" /></a>}
          <div className={row}><Switch on={preferences.write_applications} onChange={(write_applications) => saveSettings({ write_applications })}><span><span className="block leading-5">Prepare applications without asking</span><span className="block text-[13px] leading-[18px] font-normal text-mute">For jobs that fit you well. Sending waits for your yes.</span></span></Switch></div>
          <Fold name="What I may do in your Drive" icon={icons.shield} className="py-1.5"><div className="pb-3"><Rules /></div></Fold>
        </div>
        <div className="mt-5 text-[14px]">
          {asking ? <div className="flex flex-wrap items-center gap-2"><span className="mr-2 text-soft">Forget this CV?</span><button type="button" onClick={async () => { if (await dropCv()) onClose() }} className={primary}>Forget it</button><button type="button" onClick={() => setAsking(false)} className={quiet}>Keep</button></div>
            : <button type="button" onClick={() => setAsking(true)} className="flex items-center gap-2 font-medium text-mute underline-offset-4 transition-colors hover:text-ink hover:underline"><Icon path={icons.bin} />Disconnect my CV</button>}
        </div>
      </div>
    </Sheet>
  )
}
