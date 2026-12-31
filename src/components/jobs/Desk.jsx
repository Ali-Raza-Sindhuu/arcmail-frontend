import { motion } from 'motion/react'
import { working } from '../../lib/steps.js'
import { useApp } from '../../lib/store.jsx'
import { Progress, primary, quiet } from '../app/parts.jsx'
import { DriveMark, Icon, icons } from '../ui.jsx'
import { asksOf } from './Yes.jsx'

export const views = [['find', 'Find', icons.search], ['mine', 'My jobs', icons.board], ['insights', 'Insights', icons.rank]]
const round = 'grid size-9 shrink-0 place-items-center rounded-full border border-edge bg-paper transition-colors hover:border-ink'

/* The user's main CV in Google Drive. Until there is one, this is the first thing to do. */
function CvButton({ onClick }) {
  const { user: { gmail, drive }, readingCv } = useApp()
  const missing = gmail && !drive
  const ended = drive && !drive.active
  return (
    <button type="button" onClick={onClick} aria-label={missing ? 'Add your CV' : 'Your CV'} title={drive?.file_name ?? 'Your CV'} className={`${missing ? primary : quiet} !h-9 !px-3.5 !text-[13px]`}>
      {ended ? <Icon path={icons.alert} className="size-4 text-red" /> : <DriveMark className={`size-3.5 ${readingCv ? 'animate-pulse' : ''}`} />}<span className="max-xl:hidden max-lg:inline max-sm:hidden">{missing ? 'Add CV' : 'CV'}</span>
    </button>
  )
}

/* The window of the Jobs page. The row on top stays the same in every view, so the user always knows where they are.
   Everything lies on one white sheet, parted by thin lines and not by boxes. `tools` belong to the view and stand in the same row. */
export default function Desk({ view, onView, onSheet, onCall, tools, covered = false, children }) {
  const { user, jobs, step } = useApp()
  const waiting = asksOf(jobs).length
  return (
    <div className="flex min-h-0 flex-1 flex-col lg:h-svh lg:p-3">
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-paper lg:rounded-[1.6rem] lg:shadow-sheet">
        <header className={`flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2.5 px-4 pt-4 pb-3 lg:px-5 ${covered ? 'max-lg:hidden' : ''}`}>
          <h1 className="text-[20px] leading-7 font-normal tracking-[-0.03em]">Jobs</h1>
          <div role="group" aria-label="View" className="isolate order-last flex rounded-full bg-ink/[0.07] p-1 max-sm:w-full sm:order-none sm:ml-2">
            {views.map(([id, name, icon]) => (
              <button key={id} type="button" aria-pressed={view === id} onClick={() => onView(id)} className={`relative flex h-8 items-center justify-center gap-2 rounded-full px-3.5 text-[13px] font-medium transition-colors max-sm:flex-1 max-sm:px-2 ${view === id ? '' : 'text-mute hover:text-ink'}`}>
                {view === id && <motion.span layoutId="jobs-view" transition={{ type: 'spring', stiffness: 420, damping: 38 }} className="absolute inset-0 -z-10 rounded-full bg-paper shadow-[0_1px_2px_rgb(15_15_15/0.12)]" />}
                <Icon path={icon} className="size-3.5" />{name}
                {id === 'mine' && waiting > 0 && <span title={`${waiting} waiting for you`} className="min-w-[18px] rounded-full bg-ink px-1 text-center text-[11px] leading-[18px] text-white tabular-nums">{waiting}<span className="sr-only"> waiting for you</span></span>}
              </button>
            ))}
          </div>
          {tools}
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={onCall} title="Somebody calls? Press C" className={`${quiet} !h-9 !px-3.5 !text-[13px]`}><Icon path={icons.phone} />Call</button>
            <CvButton onClick={() => onSheet('cv')} />
            <button type="button" onClick={() => onSheet('profile')} aria-label="Your profile" title="Your profile" className={round}><Icon path={icons.person} /></button>
            <button type="button" onClick={() => onSheet('new')} aria-label="Add a job" title="Add a job" className={round}><Icon path={icons.plus} /></button>
          </div>
          {step && <div className="order-last w-full lg:hidden"><p role="status" className="text-[13px] leading-5 text-mute">{working(step, user.gmail)}</p><Progress step={step} label="Progress" className="mt-1.5" track="bg-[#d6d6d6]" /></div>}
        </header>
        {children}
      </div>
    </div>
  )
}

/* A list with what is open beside it. On phones the open thing covers the list. */
export function Pair({ open, detail, children }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col border-line lg:grid lg:border-t lg:grid-cols-[minmax(0,1fr)_minmax(0,1.32fr)] lg:grid-rows-[minmax(0,1fr)]">
      <main className="relative flex min-h-0 flex-1 flex-col">{children}</main>
      <div className={`border-line bg-paper lg:relative lg:z-auto lg:flex lg:min-h-0 lg:border-l ${open ? 'fixed inset-0 z-40 flex' : 'hidden'}`}>{detail}</div>
    </div>
  )
}
