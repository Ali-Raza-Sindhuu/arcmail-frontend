import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CategoryEditor from '../components/app/CategoryEditor.jsx'
import CategoryIcon from '../components/app/CategoryIcon.jsx'
import { Open } from '../components/app/Open.jsx'
import { GroupChip, Page, Rolling, card, heading, primary, quiet } from '../components/app/parts.jsx'
import Tabs from '../components/settings/Tabs.jsx'
import { Icon, icons } from '../components/ui.jsx'
import { inGroup } from '../lib/categories.js'
import { count } from '../lib/inbox.js'
import { useApp } from '../lib/store.jsx'

const weight = { first: ['Comes first', icons.up], later: ['Can wait', icons.down] }

function Group({ group, emails, total, onEdit }) {
  const own = emails.filter(inGroup(group))
  return (
    <li className={`relative flex flex-col bg-paper transition-shadow hover:shadow-float ${card}`}>
      <div className="flex items-start justify-between gap-3">
        <span className={`grid size-9 place-items-center rounded-[11px] ${group.look.chip}`}><CategoryIcon name={group.icon} className="size-[18px]" /></span>
        <button type="button" onClick={onEdit} aria-label={`Edit ${group.name}`} title="Edit" className="relative z-10 grid size-9 place-items-center rounded-full text-mute transition-colors hover:bg-page hover:text-ink"><Icon path={icons.pen} /></button>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-4">
        <h2 className="min-w-0 text-[16px] leading-6 font-normal break-words"><Link to={`/inbox?category=${group.id}`} className="after:absolute after:inset-0 after:rounded-[20px]">{group.name}</Link></h2>
        <span className="flex shrink-0 items-center gap-2">{weight[group.weight] && <span title={weight[group.weight][0]} className="text-mute"><Icon path={weight[group.weight][1]} className="size-4" /><span className="sr-only">{weight[group.weight][0]}</span></span>}<Rolling value={own.length} className="text-[16px] leading-6 text-mute tabular-nums" /></span>
      </div>
      <span aria-hidden="true" className="mt-2 h-1 overflow-hidden rounded-full bg-page"><span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${total ? (own.length / total) * 100 : 0}%`, background: group.look.bar }} /></span>
      <ul className="mt-3.5 flex flex-wrap gap-1.5 empty:hidden">
        {group.parts.map((p) => <li key={p.id} className="relative z-10"><Link to={`/inbox?category=${p.id}`} className="flex items-center gap-1.5 rounded-full bg-page px-2.5 py-1 text-[13px] leading-4 transition-colors hover:bg-well">{p.name}<span className="text-mute tabular-nums">{emails.filter(inGroup(p)).length}</span></Link></li>)}
      </ul>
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
      name="Categories" tabs={<Tabs at="categories" />}
      action={(
        <>
          {read.length > 0 && <button type="button" disabled={Boolean(step)} onClick={() => { setChanged(false); setAsking(true) }} className={quiet}><Icon path={icons.refresh} />Make them again</button>}
          <button type="button" onClick={() => setEditing('new')} className={primary}><Icon path={icons.plus} />New category</button>
        </>
      )}
    >
      {asking && !step && (
        <div role="status" className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[20px] bg-paper p-3 pl-5">
          <p className="min-w-0 flex-1 basis-64 text-[14px] leading-5">Make new categories from your last {count(Math.min(read.length, 30), 'email')}? Yours stay.</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => { setAsking(false); startAgent(true, true) }} className={primary}>Make new ones</button>
            <button type="button" onClick={() => setAsking(false)} className={quiet}>Not now</button>
          </div>
        </div>
      )}
      {changed && !asking && !step && read.length > 0 && (
        <div role="status" className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[20px] bg-paper p-3 pl-5">
          <p className="min-w-0 flex-1 basis-64 text-[14px] leading-5">Also sort your {count(read.length, 'email')} again?</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => { setChanged(false); startAgent(true) }} className={primary}>Sort again</button>
            <button type="button" onClick={() => setChanged(false)} className={quiet}>Not now</button>
          </div>
        </div>
      )}
      <ul className="grid gap-4 md:grid-cols-2 @4xl:grid-cols-3">
        {shelf.mains.map((g) => <Group key={g.id} group={g} emails={read} total={read.length} onEdit={() => setEditing(g.id)} />)}
        <li className="flex"><button type="button" onClick={() => setEditing('new')} className="grid min-h-36 w-full place-items-center rounded-[20px] border border-dashed border-[#b4b4b4] p-6 text-center text-[14px] font-medium text-soft transition-colors hover:border-ink hover:text-ink"><span><span className="mx-auto mb-2 grid size-9 place-items-center rounded-[11px] bg-paper shadow-float"><Icon path={icons.plus} className="size-4" /></span>Add your own</span></button></li>
      </ul>

      {moved.length > 0 && <section className={`mt-4 bg-paper ${card}`}>
        <h2 className={heading}>Learned from you</h2>
          <ul className="mt-3.5 grid gap-2 lg:grid-cols-2">
            {moved.slice(0, 12).map((e) => (
              <li key={e.id}><Open to={`/inbox?email=${e.id}`} className="block rounded-[14px] bg-page p-3 transition-colors hover:bg-well"><span className="block truncate text-[14px] leading-5 font-medium">{e.subject}</span><span className="mt-2 flex flex-wrap items-center gap-1.5 text-[13px] text-mute"><GroupChip group={e.aiGroup} className="opacity-60" />to<GroupChip group={e.group} /></span></Open></li>
            ))}
          </ul>
      </section>}

      {editing && <CategoryEditor group={shelf.byId[editing]} emails={editing === 'new' ? 0 : read.filter(inGroup(shelf.byId[editing])).length} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); setChanged(true) }} />}
    </Page>
  )
}
