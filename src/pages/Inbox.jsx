import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Popover, { GroupOptions, Option } from '../components/app/Popover.jsx'
import Reader from '../components/app/Reader.jsx'
import CategoryIcon from '../components/app/CategoryIcon.jsx'
import { Level, Search, Split } from '../components/app/parts.jsx'
import Avatar from '../components/app/Avatar.jsx'
import { Icon, icons } from '../components/ui.jsx'
import { decisionOf, decisions, isUnsure } from '../lib/activity.js'
import { inGroup } from '../lib/categories.js'
import { count, isDue, isTask, levelById, levels, waitsForReply } from '../lib/inbox.js'
import { useApp } from '../lib/store.jsx'

const kinds = [
  { id: 'todo', name: 'Things to do', match: isTask },
  { id: 'reply', name: 'Needs a reply', match: waitsForReply },
  { id: 'draft', name: 'Reply ready', match: (e) => !e.done && e.draft },
  { id: 'due', name: 'With a deadline', match: isDue },
  { id: 'warning', name: 'Possible tricks', match: (e) => Boolean(e.warning) },
  { id: 'unsure', name: 'Category not sure', match: isUnsure },
  ...decisions.map((d) => ({ id: d.id, name: d.name, hidden: true, match: (e) => e.read && decisionOf(e) === d.id })),
  { id: 'done', name: 'Done', match: (e) => e.done },
  { id: 'unread', name: 'Not read yet', match: (e) => !e.read },
]
const kindById = Object.fromEntries(kinds.map((k) => [k.id, k]))

function Row({ email, active, dated, onClick }) {
  const row = useRef(null)
  useEffect(() => { if (active) row.current.scrollIntoView({ block: 'nearest' }) }, [active])
  return (
    <li>
      <button ref={row} type="button" aria-current={active} onClick={onClick} className={`flex w-full scroll-mt-9 scroll-mb-2 gap-3 rounded-[14px] px-3 py-2.5 text-left transition-colors ${active ? 'bg-paper shadow-[0_1px_2px_rgb(15_15_15/0.08)]' : 'hover:bg-[#e0e0e0]'} ${email.done ? 'opacity-55' : ''}`}>
        <Avatar name={email.sender} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-[13px] leading-[18px]">
            <span className="truncate text-soft">{email.sender}</span>
            {email.warning && <Icon path={icons.alert} className="size-3.5 text-ink" />}
            <span className={`ml-auto shrink-0 ${dated && email.dueWhen ? 'font-medium text-ink' : 'text-mute'}`}>{dated && email.dueWhen ? `Due ${email.dueWhen}` : email.time}</span>
          </span>
          <span className="flex items-center gap-2 py-0.5">
            <span className="min-w-0 flex-1 truncate text-[14px] leading-5 font-medium">{email.subject}</span>
            {!email.done && (email.level === 'Critical' || email.level === 'High') && <Level level={email.level} className="!px-1.5 !py-0 !text-[11px]" />}
          </span>
          <span className="flex items-center gap-2">
            <span className="min-w-0 flex-1 truncate text-[13px] leading-[19px] text-mute">{email.todo ?? email.summary}</span>
            {email.group && <span title={email.group.path} className={`grid size-5 shrink-0 place-items-center rounded-full ${email.group.look.chip}`}><CategoryIcon name={email.group.icon} className="size-3" /></span>}
          </span>
        </span>
      </button>
    </li>
  )
}

function Filter({ label, value, children }) {
  return (
    <Popover label={value ? `${label}: ${value}` : `Filter by ${label.toLowerCase()}`} look={`flex h-9 shrink-0 items-center gap-1.5 rounded-full pr-2.5 pl-3.5 text-[13px] font-medium whitespace-nowrap transition-colors ${value ? 'bg-ink text-white' : 'bg-paper text-soft shadow-[0_1px_2px_rgb(15_15_15/0.08)] hover:text-ink'}`} button={<><span className="max-w-36 truncate">{value ?? label}</span><Icon path={icons.down} className="size-3.5" /></>}>
      {children}
    </Popover>
  )
}

/* Every email, the newest first. The address holds the filters and the open email, so links and the back button work. */
export default function Inbox() {
  const { emails, shelf, change } = useApp()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const search = useRef(null)
  useEffect(() => { document.title = 'All emails | ARCMAIL' }, [])

  const set = (name, value, options) => setParams((now) => {
    const next = new URLSearchParams(now)
    value ? next.set(name, value) : next.delete(name)
    // Another filter shows another list, and that starts with its own first email.
    if (name !== 'email') next.delete('email')
    return next
  }, options)
  const kind = kindById[params.get('status')]
  const level = levelById[params.get('level')]
  const group = shelf.byId[params.get('category')]
  const openId = params.has('email') ? Number(params.get('email')) : null
  const show = (id, options) => set('email', id, options)

  const words = query.trim().toLowerCase()
  const rules = {
    kind: (e) => !kind || kind.match(e),
    level: (e) => !level || (!e.done && e.level === level.id),
    group: (e) => !group || inGroup(group)(e),
    words: (e) => !words || `${e.sender} ${e.address ?? ''} ${e.subject} ${e.summary} ${e.todo ?? ''} ${e.group?.path ?? ''}`.toLowerCase().includes(words),
  }
  // What each filter still finds together with the other two.
  const rest = (without) => emails.filter((e) => Object.entries(rules).every(([name, fits]) => name === without || fits(e)))
  const found = rest()
  const days = [...new Set(found.map((e) => e.day))].map((day) => [day, found.filter((e) => e.day === day)])
  const inGroups = rest('group').reduce((all, e) => {
    if (e.group) for (const id of new Set([e.group.id, e.group.main.id])) all[id] = (all[id] ?? 0) + 1
    return all
  }, {})
  const filtered = kind || level || group || words
  const clear = () => { setQuery(''); setParams({}) }

  // An email from a link opens even if it does not fit the filter. Wide screens always show one beside the list; phones only after a tap.
  const current = emails.find((e) => e.id === openId) ?? found[0]
  const at = found.findIndex((e) => e.id === current?.id)
  const step = (by) => { if (found[at + by]) show(found[at + by].id, { replace: true }) }

  useEffect(() => {
    const press = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea, select')) return
      if (e.key === '/') { e.preventDefault(); search.current.focus() }
      if (e.key === 'j') step(1)
      if (e.key === 'k') step(-1)
      if (e.key === 'e' && current) change(current.id, { done: !current.done })
      if (e.key === 'Escape' && openId) show(null, { replace: true })
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  })

  return (
    <Split open={openId !== null} detail={current && <Reader key={current.id} email={current} onBack={() => show(null, { replace: true })} onStep={step} first={at <= 0} last={at === found.length - 1} />}>
          <header className="shrink-0 px-4 pt-5 pb-2.5 lg:px-5">
            <div className="flex items-center justify-between gap-4">
              <h1 className="shrink-0 text-[20px] leading-7 font-normal tracking-[-0.03em]">All emails</h1>
              <Search value={query} onChange={setQuery} inputRef={search} label="Search" hint="/" className="w-full max-w-64" />
            </div>
            <div role="group" aria-label="Filters" className="mt-3 flex items-center gap-1.5 max-sm:-mx-4 max-sm:overflow-x-auto max-sm:px-4 sm:flex-wrap">
              <Filter label="Category" value={group?.name}>
                {(close) => (
                  <>
                    <Option active={!group} onClick={() => { set('category'); close() }} count={rest('group').length}>All categories</Option>
                    <GroupOptions value={group?.id} counts={inGroups} onPick={(id) => { set('category', id); close() }} />
                  </>
                )}
              </Filter>
              <Filter label="Priority" value={level?.name}>
                {(close) => (
                  <>
                    <Option active={!level} onClick={() => { set('level'); close() }}>Any priority</Option>
                    {levels.map((l) => <Option key={l.id} active={level === l} onClick={() => { set('level', l.id); close() }} count={rest('level').filter((e) => !e.done && e.level === l.id).length} icon={<span className="size-2.5 rounded-[3px]" style={{ background: l.color }} />}>{l.name}</Option>)}
                  </>
                )}
              </Filter>
              <Filter label="Status" value={kind?.name}>
                {(close) => (
                  <>
                    <Option active={!kind} onClick={() => { set('status'); close() }}>Any status</Option>
                    {kinds.filter((k) => !k.hidden || k === kind).map((k) => <Option key={k.id} active={kind === k} onClick={() => { set('status', k.id); close() }} count={rest('kind').filter(k.match).length}>{k.name}</Option>)}
                  </>
                )}
              </Filter>
              <span role="status" className="ml-auto shrink-0 pl-2 text-[13px] text-mute tabular-nums">{filtered ? `${found.length} of ${emails.length}` : count(emails.length, 'email')}</span>
              {filtered && <button type="button" onClick={clear} aria-label="Clear all filters" title="Clear all filters" className="grid size-7 shrink-0 place-items-center rounded-full text-mute hover:bg-[#dcdcdc] hover:text-ink"><Icon path={icons.close} className="size-3.5" /></button>}
            </div>
          </header>

          <div className="relative min-h-0 flex-1 overflow-y-auto px-2 pb-28 lg:pb-3">
            {days.map(([day, list]) => (
              <section key={day} aria-label={day}>
                <h2 className="sticky top-0 z-10 bg-page px-3 pt-2.5 pb-1.5 text-[13px] leading-[18px] font-normal text-mute lg:bg-[#ebebeb]">{day}</h2>
                <ul className="space-y-0.5">{list.map((e) => <Row key={e.id} email={e} active={current?.id === e.id} dated={kind?.id === 'due'} onClick={() => show(e.id)} />)}</ul>
              </section>
            ))}
            {!days.length && (
              <div className="px-5 py-16 text-center text-[14px] text-mute">
                <p>{words ? `No emails match "${query.trim()}".` : 'No emails here.'}</p>
                <button type="button" onClick={clear} className="mt-2 font-medium text-ink underline underline-offset-4">Show all emails</button>
              </div>
            )}
          </div>
    </Split>
  )
}
