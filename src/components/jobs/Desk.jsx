import { working } from '../../lib/steps.js'
import { useApp } from '../../lib/store.jsx'
import { Progress, Segments, Window, primary, quiet } from '../app/parts.jsx'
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
    <Window
      plain name="Jobs" covered={covered} tools={tools}
      views={<Segments label="View" value={view} onPick={onView} options={views.map(([id, name, icon]) => ({ id, name, icon, badge: id === 'mine' && waiting > 0 && <span title={`${waiting} waiting for you`} className="min-w-[18px] rounded-full bg-ink px-1 text-center text-[11px] leading-[18px] text-white tabular-nums">{waiting}<span className="sr-only"> waiting for you</span></span> }))} />}
      action={(
        <>
          <button type="button" onClick={onCall} title="Somebody calls? Press C" className={`${quiet} !h-9 !px-3.5 !text-[13px]`}><Icon path={icons.phone} />Call</button>
          <CvButton onClick={() => onSheet('cv')} />
          <button type="button" onClick={() => onSheet('profile')} aria-label="Your profile" title="Your profile" className={round}><Icon path={icons.person} /></button>
          <button type="button" onClick={() => onSheet('new')} aria-label="Add a job" title="Add a job" className={round}><Icon path={icons.plus} /></button>
        </>
      )}
      note={step && <span className="block lg:hidden"><span className="text-[13px]">{working(step, user.gmail)}</span><Progress step={step} label="Progress" className="mt-1.5" track="bg-[#d6d6d6]" /></span>}
    >
      {children}
    </Window>
  )
}
