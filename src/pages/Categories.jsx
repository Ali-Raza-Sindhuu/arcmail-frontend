import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CategoryEditor from '../components/app/CategoryEditor.jsx'
import CategoryIcon from '../components/app/CategoryIcon.jsx'
import { GroupChip, Page, Rolling, card, heading, primary, quiet } from '../components/app/parts.jsx'
import { Icon, icons } from '../components/ui.jsx'
import { inGroup, weightById } from '../lib/categories.js'
import { count } from '../lib/inbox.js'
import { useApp } from '../lib/store.jsx'

const maker = (g) => (g.rest ? 'For what fits nowhere else' : g.made_by === 'user' ? 'Yours' : g.made_by === 'agent' ? 'Made for your emails' : 'To start with')

function Group({ group, emails, total, onEdit }) {
  const own = emails.filter(inGroup(group))
  return (
    <li className={`relative flex flex-col bg-paper transition-shadow hover:shadow-float ${card}`}>
      <div className="flex items-start justify-between gap-3">
        <span className={`grid size-9 place-items-center rounded-[11px] ${group.look.chip}`}><CategoryIcon name={group.icon} className="size-[18px]" /></span>
        <button type="button" onClick={onEdit} aria-label={`Edit ${group.name}`} className="relative z-10 flex h-9 items-center gap-1.5 rounded-full border border-line px-3.5 text-[13px] font-medium transition-colors hover:border-ink"><Icon path={icons.pen} className="size-3.5" />Edit</button>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-4">
        <h2 className="min-w-0 text-[16px] leading-6 font-normal break-words"><Link to={`/inbox?category=${group.id}`} className="after:absolute after:inset-0 after:rounded-[20px]">{group.name}</Link></h2>
        <Rolling value={own.length} className="text-[16px] leading-6 text-mute tabular-nums" />
      </div>
      <span aria-hidden="true" className="mt-2 h-1 overflow-hidden rounded-full bg-page"><span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${total ? (own.length / total) * 100 : 0}%`, background: group.look.bar }} /></span>
      <p className="mt-2.5 text-[13px] leading-[18px] text-pretty text-mute first-letter:uppercase">{group.hint || 'You have not written what belongs here.'}</p>
      <ul className="mt-3 mb-3.5 flex flex-wrap gap-1.5">
        {group.parts.map((p) => <li key={p.id} className="relative z-10"><Link to={`/inbox?category=${p.id}`} className="flex items-center gap-1.5 rounded-full bg-page px-2.5 py-1 text-[13px] leading-4 transition-colors hover:bg-well">{p.name}<span className="text-mute tabular-nums">{emails.filter(inGroup(p)).length}</span></Link></li>)}
      </ul>
      <p className="mt-auto flex flex-wrap justify-between gap-x-4 border-t border-line pt-3 text-[13px] leading-[18px] text-mute"><span>{weightById[group.weight].name === 'Normal' ? 'Normal importance' : weightById[group.weight].name}</span><span>{maker(group)}</span></p>
    </li>
  )
}

export default function Categories() {
  const { emails, shelf, step, startAgent } = useApp()
  // Which category is open in the sheet: an id, 'new', or null.
  const [editing, setEditing] = useState(null)
  const [changed, setChanged] = useState(false)
  const [asking, setAsking] = useState(false)
  useEffect(() => { document.title = 'Categories | ARCMAIL' }, [])
  const read = emails.filter((e) => e.read)
  const moved = read.filter((e) => e.by_user && e.aiGroup && e.aiGroup.id !== e.group.id)

  return (
    <Page
      name="Categories" lead={read.length ? 'I make these from the emails you get, and I add one when several new emails fit nowhere. You can rename them, add your own, and write what belongs in each. What you change stays.' : 'These are only a start. When I read your emails, I make categories that fit them. The ones you add or change stay.'}
      action={(
        <>
          {read.length > 0 && <button type="button" disabled={Boolean(step)} onClick={() => { setChanged(false); setAsking(true) }} className={quiet}><Icon path={icons.refresh} />Make them again</button>}
          <button type="button" onClick={() => setEditing('new')} className={primary}><Icon path={icons.plus} />New category</button>
        </>
      )}
    >
      {asking && !step && (
        <div role="status" className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[20px] bg-paper p-3 pl-5">
          <p className="min-w-0 flex-1 basis-64 text-[14px] leading-5">I look at your emails, make new categories and sort your last {count(Math.min(read.length, 30), 'email')} into them. The ones you made, changed or use in a rule stay.</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => { setAsking(false); startAgent(true, true) }} className={primary}>Make new ones</button>
            <button type="button" onClick={() => setAsking(false)} className={quiet}>Not now</button>
          </div>
        </div>
      )}
      {changed && !asking && !step && read.length > 0 && (
        <div role="status" className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[20px] bg-paper p-3 pl-5">
          <p className="min-w-0 flex-1 basis-64 text-[14px] leading-5">Your changes count for every new email. Shall I also sort the {count(read.length, 'email')} you have again?</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => { setChanged(false); startAgent(true) }} className={primary}>Sort again</button>
            <button type="button" onClick={() => setChanged(false)} className={quiet}>Not now</button>
          </div>
        </div>
      )}
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {shelf.mains.map((g) => <Group key={g.id} group={g} emails={read} total={read.length} onEdit={() => setEditing(g.id)} />)}
        <li className="flex"><button type="button" onClick={() => setEditing('new')} className="grid min-h-36 w-full place-items-center rounded-[20px] border border-dashed border-[#b4b4b4] p-6 text-center text-[14px] font-medium text-soft transition-colors hover:border-ink hover:text-ink"><span><span className="mx-auto mb-2 grid size-9 place-items-center rounded-[11px] bg-paper shadow-float"><Icon path={icons.plus} className="size-4" /></span>Add your own</span></button></li>
      </ul>

      <section className={`mt-4 bg-paper ${card}`}>
        <h2 className={heading}>What I learn from you</h2>
        <p className="mt-1.5 max-w-[72ch] text-[14px] leading-[21px] text-pretty text-mute">{moved.length ? 'When you move an email, I show the AI your last twelve moves as examples before it sorts new ones.' : 'If an email is in the wrong place, open it and move it. I show the AI your last twelve moves as examples before it sorts new ones.'}</p>
        {moved.length > 0 && (
          <ul className="mt-3.5 grid gap-2 lg:grid-cols-2">
            {moved.slice(0, 12).map((e) => (
              <li key={e.id}><Link to={`/inbox?email=${e.id}`} className="block rounded-[14px] bg-page p-3 transition-colors hover:bg-well"><span className="block truncate text-[14px] leading-5 font-medium">{e.subject}</span><span className="mt-2 flex flex-wrap items-center gap-1.5 text-[13px] text-mute"><GroupChip group={e.aiGroup} className="opacity-60" />to<GroupChip group={e.group} /></span></Link></li>
            ))}
          </ul>
        )}
      </section>

      {editing && <CategoryEditor group={shelf.byId[editing]} emails={editing === 'new' ? 0 : read.filter(inGroup(shelf.byId[editing])).length} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); setChanged(true) }} />}
    </Page>
  )
}
