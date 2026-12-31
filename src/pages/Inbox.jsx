import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Choice from '../components/Choice.jsx'
import Avatar from '../components/app/Avatar.jsx'
import CategoryIcon from '../components/app/CategoryIcon.jsx'
import Popover, { GroupOptions, Option } from '../components/app/Popover.jsx'
import Reader from '../components/app/Reader.jsx'
import { Due, Marks, Search, Split } from '../components/app/parts.jsx'
import { Icon, icons } from '../components/ui.jsx'
import { decisionOf, decisions, isUnsure } from '../lib/activity.js'
import { inGroup } from '../lib/categories.js'
import { heatOf, isDue, isTask, levelById, levels, waitsForReply } from '../lib/inbox.js'
import { useApp } from '../lib/store.jsx'

const kinds = [
  { id: 'now', name: 'Urgent', tab: true, match: (e) => heatOf(e) === 'now' },
  { id: 'todo', name: 'To do', tab: true, match: isTask },
  { id: 'reply', name: 'Reply', tab: true, match: (e) => waitsForReply(e) || (!e.done && e.draft) },
  { id: 'due', name: 'With a date', match: isDue },
  { id: 'warning', name: 'Possible tricks', match: (e) => Boolean(e.warning) },
  { id: 'unsure', name: 'Category not sure', match: isUnsure },
  ...decisions.map((d) => ({ id: d.id, name: d.name, hidden: true, match: (e) => e.read && decisionOf(e) === d.id })),
  { id: 'done', name: 'Done', match: (e) => e.done },
  { id: 'unread', name: 'Not read yet', match: (e) => !e.read },
]
const kindById = Object.fromEntries(kinds.map((k) => [k.id, k]))

/* What needs the user is dark, says what to do, and shows its time. Everything else is one quiet line. */
function Row({ email, active, onClick }) {
  const row = useRef(null)
  useEffect(() => { if (active) row.current.scrollIntoView({ block: 'nearest' }) }, [active])
  const heat = heatOf(email)
  const asks = !email.done && (heat || email.needs_action || email.needs_reply)
  return (
    <li>
      <button ref={row} type="button" aria-current={active} title={email.subject} onClick={onClick} className={`flex w-full scroll-mt-9 scroll-mb-2 items-center gap-3 rounded-[14px] px-3 py-2.5 text-left transition-colors ${active ? 'bg-paper shadow-[0_1px_2px_rgb(15_15_15/0.08)]' : 'hover:bg-[#e0e0e0]'} ${email.done ? 'opacity-55' : ''}`}>
        <Avatar name={email.sender} heat={heat} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-[13px] leading-[18px]">
            <span className={`truncate ${asks ? 'font-medium' : 'text-soft'}`}>{email.sender}</span>
            <span className="ml-auto shrink-0 text-mute tabular-nums">{email.time}</span>
          </span>
          <span className="mt-0.5 flex h-[22px] items-center gap-1.5">
            <span className={`min-w-0 flex-1 truncate text-[14px] leading-5 ${asks ? '' : 'text-mute'}`}>{(asks && email.todo) || email.subject}</span>
            <Marks email={email} />
            {asks && email.deadline ? <Due email={email} /> : email.group && <span title={email.group.path} className="grid size-5 shrink-0 place-items-center text-[#8a8a8a]"><CategoryIcon name={email.group.icon} className="size-3.5" /></span>}
          </span>
        </span>
      </button>
    </li>
  )
}

const tool = 'grid size-10 shrink-0 place-items-center rounded-full bg-paper text-soft shadow-[0_1px_2px_rgb(15_15_15/0.08)] transition-colors hover:text-ink'

/* Every email, the newest first, with one tab for each reason to come here. Reading, answering and ticking off happen beside the list.
   The address holds the filters and the open email, so links and the back button work. */
export default function Inbox() {
  const { emails, replies, shelf, change } = useApp()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const search = useRef(null)
  useEffect(() => { document.title = 'Mail | ARCMAIL' }, [])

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
  const clear = () => { setQuery(''); setParams({}) }

  // An email from a link opens even if it does not fit the filter. Wide screens always show one beside the list; phones only after a tap.
  const current = emails.find((e) => e.id === openId) ?? found[0]
  const at = found.findIndex((e) => e.id === current?.id)
  const step = (by) => { if (found[at + by]) show(found[at + by].id, { replace: true }) }

  useEffect(() => {
    const press = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea, select') || document.querySelector('dialog[open]')) return
      if (e.key === '/') { e.preventDefault(); search.current.focus() }
      if (e.key === 'j') step(1)
      if (e.key === 'k') step(-1)
      if (e.key === 'e' && !e.repeat && current) change(current.id, { done: !current.done })
      if (e.key === 'Escape' && openId) show(null, { replace: true })
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  })

  return (
    <Split open={openId !== null} detail={current && <Reader key={current.id} email={current} onBack={() => show(null, { replace: true })} onStep={step} first={at <= 0} last={at === found.length - 1} />}>
          <header className="shrink-0 px-4 pt-5 pb-2 lg:px-5">
            <div className="flex items-center gap-2">
              <h1 className="mr-auto shrink-0 text-[20px] leading-7 font-normal tracking-[-0.03em]">Mail</h1>
              <Search value={query} onChange={setQuery} inputRef={search} label="Search" className="w-full max-w-56" />
              <Popover label="Filter" align="right" look={tool} button={<Icon path={icons.sliders} />}>
                {(close) => {
                  const pick = (name, value) => { set(name, value); close() }
                  const line = 'mt-1.5 border-t border-line pt-1.5'
                  return (
                    <>
                      <GroupOptions value={group?.id} counts={inGroups} onPick={(id) => pick('category', id === group?.id ? null : id)} />
                      <Link to="/categories" className="flex h-9 items-center gap-2.5 rounded-[12px] px-3 text-[13px] text-mute hover:bg-page hover:text-ink max-sm:h-11"><Icon path={icons.pen} className="mx-1 size-4" />Edit categories</Link>
                      <div className={line}>{levels.map((l) => <Option key={l.id} active={level === l} onClick={() => pick('level', level === l ? null : l.id)} count={rest('level').filter((e) => !e.done && e.level === l.id).length} icon={<span className="size-2.5 rounded-[3px]" style={{ background: l.color }} />}>{l.name}</Option>)}</div>
                      <div className={line}>{kinds.filter((k) => !k.tab && (!k.hidden || k === kind)).map((k) => <Option key={k.id} active={kind === k} onClick={() => pick('status', kind === k ? null : k.id)} count={rest('kind').filter(k.match).length}>{k.name}</Option>)}</div>
                    </>
                  )
                }}
              </Popover>
              <Link to="/priority" aria-label="Show as board" title="Show as board" className={`${tool} max-sm:hidden`}><Icon path={icons.board} /></Link>
            </div>
            <Choice
              label="Show" ground="bg-[#dcdcdc]" className="mt-3 !text-[13px] [&_button]:!px-2" value={kind ? kind.id : 'all'} onPick={(id) => set('status', id === 'all' ? null : id)}
              options={[['all', 'All'], ...kinds.filter((k) => k.tab).map((k) => { const n = rest('kind').filter(k.match).length; return [k.id, <span key={k.id}>{k.name}{n > 0 && <span className={`ml-1.5 tabular-nums ${k.id === 'now' ? 'text-red' : 'text-mute'}`}>{n}</span>}</span>] })]}
            />
            {(group || level || (kind && !kind.tab)) && (
              <ul aria-label="Filters" className="mt-2.5 flex flex-wrap gap-1.5">
                {[[group, 'category'], [level, 'level'], [kind && !kind.tab && kind, 'status']].filter(([on]) => on).map(([on, name]) => (
                  <li key={name}><button type="button" onClick={() => set(name)} aria-label={`Remove the filter ${on.name}`} className="flex h-8 items-center gap-1.5 rounded-full bg-ink pr-2.5 pl-3 text-[13px] text-white">{on.name}<Icon path={icons.close} className="size-3" /></button></li>
                ))}
              </ul>
            )}
          </header>

          <div className="relative min-h-0 flex-1 overflow-y-auto px-2 pb-28 lg:pb-3">
            {days.map(([day, list]) => (
              <section key={day} aria-label={day}>
                <h2 className="sticky top-0 z-10 bg-page px-3 pt-2.5 pb-1.5 text-[13px] leading-[18px] font-normal text-mute lg:bg-[#ebebeb]">{day}</h2>
                <ul className="space-y-0.5">{list.map((e) => <Row key={e.id} email={e} active={current?.id === e.id} onClick={() => show(e.id)} />)}</ul>
              </section>
            ))}
            {!days.length && (
              <div className="px-5 py-16 text-center text-[14px] text-mute">
                {!words && <Icon path={icons.check} className="mx-auto mb-1.5 size-6 text-ink" />}
                <p>{words ? `Nothing for "${query.trim()}"` : 'Nothing here'}</p>
                <button type="button" onClick={clear} className="mt-2 font-medium text-ink underline underline-offset-4">Show all</button>
              </div>
            )}
            {kind?.id === 'reply' && replies.length > 0 && <Link to="/replies?show=sent" className="mx-3 mt-4 flex h-10 items-center gap-2 text-[13px] text-mute transition-colors hover:text-ink"><Icon path={icons.reply} />Sent and old replies</Link>}
          </div>
    </Split>
  )
}
