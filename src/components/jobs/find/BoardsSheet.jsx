import { useState } from 'react'
import { boardNames, exactly, isBoardLink } from '../../../lib/finds.js'
import { working } from '../../../lib/steps.js'
import { useApp } from '../../../lib/store.jsx'
import Sheet from '../../app/Sheet.jsx'
import { Progress, primary } from '../../app/parts.jsx'
import { Icon, icons } from '../../ui.jsx'

/* The companies the agent goes to. The user can add every company that has a board at Greenhouse, Lever or Ashby. */
export default function BoardsSheet({ onClose, onOpen }) {
  const { finds, step, lookForJobs, addBoard, removeBoard } = useApp()
  const [link, setLink] = useState('')
  const [busy, setBusy] = useState(false)
  const boards = finds?.boards ?? []
  const add = async (e) => {
    e.preventDefault()
    setBusy(true)
    const answer = await addBoard(link.trim())
    setBusy(false)
    if (!answer) return
    setLink('')
    if (answer.post) onOpen(answer.post)
  }
  const wrong = link.trim() && !isBoardLink(link)
  return (
    <Sheet
      title={`${boards.length} companies`} onClose={onClose}
      footer={<><div className="min-w-0 flex-1 text-[13px] leading-[18px] text-mute"><p role="status">{step ? working(step) : finds?.read_at ? `Read ${exactly(finds.read_at)}` : 'Not read yet'}</p><Progress step={step} label="Boards read" className="mt-2" /></div><button type="button" disabled={Boolean(step)} onClick={() => lookForJobs()} className={primary}><Icon path={icons.refresh} />Look again</button></>}
    >
      <form onSubmit={add} className="px-6 pt-1 pb-4">
        <label className="relative block">
          <span className="sr-only">Link to a company or a job</span>
          <input data-first value={link} disabled={busy} onChange={(e) => setLink(e.target.value)} placeholder="jobs.ashbyhq.com/company" className="h-11 w-full rounded-full border border-edge bg-paper pr-[5.5rem] pl-4 text-[14px] outline-none placeholder:text-mute focus:border-ink max-lg:text-base" />
          <button type="submit" disabled={busy || !isBoardLink(link)} className="absolute top-1.5 right-1.5 h-8 rounded-full bg-ink px-4 text-[13px] font-medium text-white transition-opacity disabled:opacity-25">{busy ? 'Reading' : 'Add'}</button>
        </label>
        <p className={`mt-2 px-1 text-[13px] leading-[18px] ${wrong ? 'text-ink' : 'text-mute'}`}>{wrong ? 'It has to be a link to Greenhouse, Lever or Ashby.' : 'A company or one job at Greenhouse, Lever or Ashby'}</p>
      </form>
      <div className="min-h-0 flex-1 overflow-y-auto border-t border-line px-6 pb-6">
        <table className="w-full text-[14px] leading-5">
          <thead className="sticky top-0 bg-paper text-left text-[12px] text-mute"><tr><th scope="col" className="py-2 font-normal">Company</th><th scope="col" className="py-2 text-right font-normal">Open to you</th><th scope="col" className="py-2 text-right font-normal">Ask</th><th scope="col" className="py-2 text-right font-normal">All jobs</th><th className="w-8"><span className="sr-only">Remove</span></th></tr></thead>
          <tbody>
            {[...boards].sort((a, b) => b.mine - a.mine || (b.counts?.yes ?? 0) - (a.counts?.yes ?? 0) || a.company.localeCompare(b.company)).map((b) => (
              <tr key={b.id} className="border-t border-line">
                <td className="py-2 pr-2"><a href={b.url} target="_blank" rel="noopener noreferrer" title={boardNames[b.way]} className="underline-offset-4 hover:underline">{b.company}</a>{b.problem && <span title={b.problem} className="ml-2 inline-flex items-center gap-1 text-[12px] text-mute"><Icon path={icons.alert} className="size-3.5" />No answer</span>}</td>
                <td className={`text-right tabular-nums ${b.counts?.yes ? 'font-medium' : 'text-mute'}`}>{b.counts?.yes ?? ''}</td>
                <td className="text-right text-mute tabular-nums">{b.counts?.ask ?? ''}</td>
                <td className="text-right text-mute tabular-nums">{b.counts?.all ?? ''}</td>
                <td className="text-right">{b.mine && <button type="button" aria-label={`Remove ${b.company}`} title="Remove" onClick={() => removeBoard(b)} className="-mr-2 grid size-8 place-items-center rounded-full text-mute hover:bg-page hover:text-ink"><Icon path={icons.close} className="size-3.5" /></button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Sheet>
  )
}
