import { useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { useSearchParams } from 'react-router-dom'
import CategoryIcon from '../components/app/CategoryIcon.jsx'
import { Rolling, Search, Segments, Window, flatSearch } from '../components/app/parts.jsx'
import { Card, Line, Pile } from '../components/mail/Cards.jsx'
import { MailLooks } from '../components/mail/Head.jsx'
import { Icon, icons } from '../components/ui.jsx'
import { inGroup } from '../lib/categories.js'
import { byPoints, heatOf, levels } from '../lib/inbox.js'
import { useApp } from '../lib/store.jsx'

const signs = { Critical: icons.bang, High: icons.up }
// The newest ones that are done. The others are in the list.
const DONE = 15
const asks = (e) => Boolean(heatOf(e) || e.needs_action || e.needs_reply)

/* What wants something stands alone. The rest lies on piles, so no column gets endless. */
function pilesOf(emails, by) {
  if (by === 'category') return emails.length > 1 ? [{ key: 'calm', name: 'Can wait', emails }] : [{ key: 'calm', emails }]
  const piles = new Map()
  for (const e of emails) piles.set(e.group?.main.id, [...(piles.get(e.group?.main.id) ?? []), e])
  return [...piles].map(([key, list]) => ({ key, name: list[0].group?.main.name ?? 'Other', icon: list[0].group?.main.icon, emails: list })).sort((a, b) => b.emails.length - a.emails.length)
}

function Column({ column, by, held, onHold, over, wide }) {
  const { emails } = column
  const first = column.id === 'done' ? [] : emails.filter(asks)
  const piles = column.id === 'done' ? [] : pilesOf(emails.filter((e) => !asks(e)), by)
  const line = (e) => <Line key={e.id} alone email={e} held={held?.id === e.id} onHold={onHold} />
  return (
    <section {...over.props} aria-label={column.name} className={`flex w-[82vw] shrink-0 snap-center flex-col border-l border-line transition-colors first:border-l-0 sm:w-64 ${wide ? 'lg:w-60' : 'lg:w-auto lg:min-w-[12rem] lg:flex-1'} ${over.here ? 'bg-page' : ''}`}>
      <h2 title={column.note} className="flex h-12 shrink-0 items-center gap-2 px-4 text-[14px] leading-5">
        {column.sign}<span className={`truncate ${emails.length ? '' : 'text-mute'}`}>{column.name}</span><Rolling value={column.total ?? emails.length} className="text-[13px] text-mute tabular-nums" />
      </h2>
      <ul className="relative min-h-24 flex-1 space-y-2 overflow-y-auto px-3 pt-0.5 pb-28 lg:pb-4">
        {over.here && <li aria-hidden="true" className="h-14 rounded-[14px] border-[1.5px] border-dashed border-[#8a8a8a]" />}
        <AnimatePresence initial={false} mode="popLayout">
          {first.map((e) => <Card key={e.id} email={e} by={by} held={held?.id === e.id} onHold={onHold} />)}
          {piles.map(({ key, ...p }) => (p.emails.length > 1 ? <Pile key={`pile-${key}`} {...p} held={held} onHold={onHold} /> : p.emails.map(line)))}
          {column.id === 'done' && emails.map(line)}
        </AnimatePresence>
        {!emails.length && !over.here && <li className="grid place-items-center rounded-[14px] border border-dashed border-edge py-6 text-mute"><Icon path={icons.check} className="size-4" /><span className="sr-only">Nothing here</span></li>}
      </ul>
    </section>
  )
}

/* The open emails as a board: by how much they matter, or by what they are about. A card can be pulled to "Done", or to another category. */
export default function Priority() {
  const { emails, shelf, change } = useApp()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [held, setHeld] = useState(null)
  const [over, setOver] = useState(null)
  const depth = useRef({})
  useEffect(() => { document.title = 'Mail | ARCMAIL' }, [])

  const by = params.get('by') === 'category' ? 'category' : 'level'
  const words = query.trim().toLowerCase()
  const read = emails.filter((e) => e.read && (!words || `${e.sender} ${e.subject} ${e.todo ?? ''} ${e.group?.path ?? ''}`.toLowerCase().includes(words)))
  const open = read.filter((e) => !e.done).sort(byPoints)
  const done = read.filter((e) => e.done).sort((a, b) => new Date(b.done_at ?? b.date) - new Date(a.done_at ?? a.date))
  const columns = [
    ...(by === 'level'
      ? levels.map((l) => ({ id: l.id, name: l.name, note: l.note, emails: open.filter((e) => e.level === l.id), sign: signs[l.id] ? <span className={`grid size-5 shrink-0 place-items-center rounded-[6px] ${l.tag}`}><Icon path={signs[l.id]} className="size-3 [stroke-width:2.8]" /></span> : <span aria-hidden="true" className="mx-1.5 size-2 shrink-0 rounded-full" style={{ background: l.color }} /> }))
      : shelf.mains.map((g) => ({ id: g.id, name: g.name, emails: open.filter(inGroup(g)), sign: <CategoryIcon name={g.icon} className="size-4 text-mute" /> })).filter((c) => c.emails.length || held).sort((a, b) => b.emails.filter(asks).length - a.emails.filter(asks).length || b.emails.length - a.emails.length)),
    { id: 'done', name: 'Done', emails: done.slice(0, DONE), total: done.length, sign: <Icon path={icons.check} className="size-4 text-mute" /> },
  ]

  /* Where the held card may go. The level of an email comes from what it says, so nobody can pull it to another one. */
  const home = held && (by === 'level' ? held.level : held.group?.main.id)
  const takes = (id) => Boolean(held) && (id === 'done' ? !held.done : held.done ? id === home : by === 'category' && id !== home)
  const drop = (id) => {
    if (takes(id)) change(held.id, id === 'done' ? { done: true } : held.done ? { done: false } : { category_id: id })
    hold(null)
  }
  const hold = (email) => { depth.current = {}; setOver(null); setHeld(email) }
  const dropping = (id) => ({
    here: over === id && takes(id),
    props: {
      // Accepted at once, so a quick drop is not lost.
      onDragEnter: (e) => { if (takes(id)) e.preventDefault(); depth.current[id] = (depth.current[id] ?? 0) + 1; setOver(id) },
      onDragLeave: () => { depth.current[id] -= 1; if (!depth.current[id]) setOver((now) => (now === id ? null : now)) },
      onDragOver: (e) => { if (takes(id)) { e.preventDefault(); e.dataTransfer.dropEffect = 'move' } },
      onDrop: (e) => { e.preventDefault(); drop(id) },
    },
  })

  return (
    <Window
      plain name="Mail"
      views={<Segments label="Columns" value={by} onPick={(id) => setParams(id === 'category' ? { by: id } : {}, { replace: true })} options={[{ id: 'level', name: 'Priority', icon: icons.rank }, { id: 'category', name: 'Category', icon: icons.folder }]} />}
      action={<><Search value={query} onChange={setQuery} label="Search" className={`w-52 max-sm:w-40 ${flatSearch}`} /><MailLooks value="board" /></>}
    >
      <main className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden lg:snap-none">
        {columns.map((c) => <Column key={c.id} column={c} by={by} wide={by === 'category'} held={held} onHold={hold} over={dropping(c.id)} />)}
      </main>
    </Window>
  )
}
