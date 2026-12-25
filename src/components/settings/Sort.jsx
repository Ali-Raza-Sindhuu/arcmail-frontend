import { useState } from 'react'
import { Link } from 'react-router-dom'
import { count, levels, listed } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import Choice from '../Choice.jsx'
import { Rolling } from '../app/parts.jsx'
import { Part, Toggle, text, useSaving } from './parts.jsx'

const kinds = [
  { id: 'action', name: 'Something to do', note: 'Somebody waits for your answer or your work' },
  { id: 'deadline', name: 'A date that comes close', note: 'The closer it is, the more it counts' },
  { id: 'alert', name: 'Bank and security', note: 'Payments, sign-ins and codes' },
  { id: 'interview', name: 'Interviews and offers', note: 'News about a job you want' },
]
const much = [['less', 'Less'], ['normal', 'Normal'], ['more', 'More']]
const rank = Object.fromEntries(levels.map((l, i) => [l.id, i]))

/* What counts for the user, with the levels of their own emails below. They change at once, because the server works them out again. */
export default function Sort() {
  const { user: { preferences }, emails } = useApp()
  const [saved, save] = useSaving()
  // The levels from before the last change, to say what it did.
  const [old, setOld] = useState(null)
  const read = emails.filter((e) => e.read && !e.done)
  const rows = levels.map((l) => ({ ...l, n: read.filter((e) => e.level === l.id).length }))
  const moved = (by) => (old ? read.filter((e) => old.has(e.id) && Math.sign(rank[e.level] - rank[old.get(e.id)]) === by).length : 0)
  const news = [moved(-1) && `${count(moved(-1), 'email')} moved up`, moved(1) && `${moved(-1) ? moved(1) : count(moved(1), 'email')} moved down`].filter(Boolean)
  const change = async (kind, value) => {
    const before = new Map(read.map((e) => [e.id, e.level]))
    if (await save({ counts: { ...preferences.counts, [kind]: value } })) setOld(before)
  }
  return (
    <Part id="sort" name="I sort by what matters to you" saved={saved}>
      <p className={`${text} text-mute`}>Every email gets points, and the points make its priority. You decide what counts more.</p>
      <ul className="mt-2">
        {kinds.map((kind) => (
          <li key={kind.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5 border-b border-line py-2.5">
            <p className="min-w-0 text-[14px] leading-5 font-medium">{kind.name}<span className="mt-0.5 block text-[13px] leading-[18px] font-normal text-mute">{kind.note}</span></p>
            <Choice label={kind.name} options={much} value={preferences.counts[kind.id]} onPick={(value) => change(kind.id, value)} ground="bg-well" className="!text-[13px] max-sm:w-full" />
          </li>
        ))}
      </ul>

      <div className="mt-4">
        <div aria-hidden="true" className="flex h-2 gap-0.5">
          {rows.filter((l) => l.n).map((l) => <span key={l.id} className="transition-[flex-grow] duration-700 first:rounded-l-[4px] last:rounded-r-[4px]" style={{ flexGrow: l.n, flexBasis: 0, background: l.color }} />)}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[14px] leading-5">
          {rows.map((l) => <li key={l.id} className="flex items-center gap-2"><span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ background: l.color }} />{l.name}<Rolling value={l.n} className="font-medium tabular-nums" /></li>)}
        </ul>
        <p role="status" className="mt-2.5 text-[13px] leading-[18px] text-mute">{!old ? `Your ${count(read.length, 'open email')} right now` : news.length ? `${listed(news)}.` : 'No email got another priority from this.'}</p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-line pt-4">
        <div className="max-w-[30rem] min-w-0"><Toggle on={preferences.second_opinion} onChange={(second_opinion) => save({ second_opinion })} note="It comes from another maker and sorts every email, too. If the two do not agree, I tell you.">Ask a second AI model</Toggle></div>
        <Link to="/categories" className="text-[14px] font-medium underline underline-offset-4">Choose which categories come first</Link>
      </div>
    </Part>
  )
}
