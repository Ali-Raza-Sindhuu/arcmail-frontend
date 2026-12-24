import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { useOutletContext, useSearchParams } from 'react-router-dom'
import { ease } from '../components/motion.jsx'
import { notify } from '../components/Toaster.jsx'
import { Chip, Search, primary, quiet } from '../components/app.jsx'
import { Avatar, Icon, icons } from '../components/ui.jsx'
import { categories, categoryById } from '../data/categories.js'
import { countBy, levels, views } from '../lib/inbox.js'

const levelStyle = {
  Urgent: 'bg-red-tint text-red',
  Important: 'bg-amber-tint text-amber',
  Normal: 'bg-well text-soft',
  Low: 'bg-page text-mute',
}

function Level({ level }) {
  return <span className={`shrink-0 rounded-[7px] px-2 py-0.5 text-[12px] leading-[18px] font-medium ${levelStyle[level]}`}>{level}</span>
}

function Row({ email, active, onClick }) {
  return (
    <li>
      <button
        type="button"
        aria-current={active}
        onClick={onClick}
        className={`flex w-full gap-3 rounded-[14px] px-3 py-3 text-left transition-colors ${active ? 'bg-paper shadow-[0_1px_2px_rgb(15_15_15/0.08)]' : 'hover:bg-well'} ${email.done ? 'opacity-55' : ''}`}
      >
        <Avatar name={email.sender} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-[13px] leading-[18px] text-mute">
            <span className="truncate font-medium text-soft">{email.sender}</span>
            <Icon path={(categoryById[email.category]?.icon ?? icons.mail)} className="ml-auto size-3.5" />
            <span className="shrink-0">{email.time}</span>
          </span>
          <span className="block truncate text-[15px] leading-[21px] font-medium">{email.subject}</span>
          <span className="block truncate text-[13px] leading-[19px] text-mute">{email.todo ?? email.summary}</span>
        </span>
      </button>
    </li>
  )
}

function Draft({ text }) {
  const [draft, setDraft] = useState(text)
  const copy = () => navigator.clipboard.writeText(draft).then(
    () => notify({ variant: 'success', title: 'Reply copied', message: 'Paste it in Gmail and check it before you send it.' }),
    () => notify({ variant: 'error', title: 'The reply was not copied', message: 'Please select the text and copy it yourself.' }),
  )
  return (
    <section className="mt-6 rounded-[18px] border border-line bg-paper p-5 shadow-[0_6px_18px_-10px_rgb(15_15_15/0.18)]">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor="draft" className="flex items-center gap-1.5 rounded-[7px] bg-green-tint px-2 py-0.5 text-[12px] leading-[18px] font-medium text-green"><Icon path={icons.spark} className="size-3.5" />Draft reply</label>
        <button type="button" onClick={copy} className={primary}><Icon path={icons.copy} />Copy</button>
      </div>
      <textarea id="draft" value={draft} onChange={(e) => setDraft(e.target.value)} className="mt-3 field-sizing-content min-h-32 w-full resize-none bg-transparent text-[15px] leading-6 outline-none max-lg:text-base" />
      <p className="mt-2 text-[13px] leading-[18px] text-mute">Check it and fill any [gaps]. ARCMAIL never sends it for you.</p>
    </section>
  )
}

function Reader({ email, onMove, onDone, onBack }) {
  return (
    <article className="px-5 pt-3 pb-32 lg:px-7 lg:pt-7">
      {/* The space at the end keeps the buttons above a toast. */}
      <button type="button" onClick={onBack} className="-ml-1 mb-3 flex h-11 items-center gap-1 text-[14px] text-soft lg:hidden">
        <Icon path={icons.back} />Back to list
      </button>
      <div className="flex items-center gap-2 text-[13px] text-mute">
        {email.read && <Level level={email.level} />}
        <span className="truncate">{email.sender}{email.address && email.address !== email.sender && ` <${email.address}>`}</span>
        <span className="ml-auto shrink-0">{email.time}</span>
      </div>
      <h2 className="mt-3 text-[24px] leading-[30px] font-semibold tracking-[-0.03em] text-balance">{email.subject}</h2>

      <section className="mt-5 rounded-[18px] bg-page p-5">
        <h3 className="text-[13px] text-mute">{email.todo ? 'What to do' : email.read ? 'In short' : 'Not read yet'}</h3>
        <p className="mt-1 text-[17px] leading-6 font-medium tracking-[-0.01em]">{email.todo ?? (email.read ? email.summary : 'Start the agent on the dashboard to read this email.')}</p>
        {email.dueWhen && <p className="mt-1 text-[14px] leading-5 font-medium text-red">Due {email.dueWhen}</p>}
        {email.todo && <p className="mt-2 text-[14px] leading-[21px] text-soft">{email.summary}</p>}
      </section>

      <p className="mt-5 text-[15px] leading-6 break-words text-soft">{email.snippet}</p>
      {email.source === 'gmail' && <p className="mt-1.5 text-[13px] text-mute">This is a short preview. Open Gmail for the full email.</p>}

      {email.draft && <Draft text={email.draft} />}

      {email.read && <section className="mt-6 border-t border-line pt-4">
        <h3 className="flex justify-between text-[14px] font-semibold">
          Why it is {email.level.toLowerCase()}<span className="tabular-nums">{email.total}</span>
        </h3>
        <ul className="mt-2 space-y-1.5 text-[14px] text-soft">
          {email.reasons.map((r) => (
            <li key={r.label} className="flex justify-between"><span>{r.label}</span><span className="text-mute tabular-nums">{r.points > 0 ? '+' : '−'}{Math.abs(r.points)}</span></li>
          ))}
          {!email.reasons.length && <li className="text-mute">Nothing in this email needs you.</li>}
        </ul>
      </section>}

      <div className="mt-6 flex items-end justify-end gap-3">
        {email.read && <label className="flex-1 text-[13px] text-mute">
          Category
          <select value={email.category} onChange={(e) => onMove(e.target.value)} className="mt-1.5 block h-10 w-full cursor-pointer rounded-full border border-edge bg-paper px-3 text-[14px] text-ink hover:border-ink">
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>}
        <button type="button" onClick={onDone} className={email.done ? quiet : primary}>
          <Icon path={icons.check} />{email.done ? 'Move back' : 'Mark done'}
        </button>
      </div>
    </article>
  )
}

export default function Inbox() {
  const { emails, change } = useOutletContext()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  useEffect(() => { document.title = 'Inbox | ARCMAIL' }, [])

  // The address holds the filter and the open email, so links and the back button work.
  const view = views[params.get('view')]
  const category = categoryById[params.get('category')]
  const openId = params.has('email') ? Number(params.get('email')) : null
  const show = (id) => setParams((now) => { const next = new URLSearchParams(now); id === null ? next.delete('email') : next.set('email', id); return next }, { replace: id === null })

  const counts = countBy(emails, 'category')
  const folders = categories.filter((c) => counts[c.id] || c.id === category?.id).sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0))
  const words = query.trim().toLowerCase()
  const found = emails.filter((e) =>
    (!view || view.match(e)) &&
    (!category || e.category === category.id) &&
    (!words || `${e.sender} ${e.subject} ${e.summary} ${e.todo ?? ''}`.toLowerCase().includes(words)))
  const groups = [
    ...levels.map((name) => [name, found.filter((e) => !e.done && e.level === name).sort((a, b) => b.total - a.total)]),
    ['Not read yet', found.filter((e) => !e.done && !e.read)],
    ['Done', found.filter((e) => e.done)],
  ].filter(([, list]) => list.length)

  // Wide screens always show an email beside the list; phones open one only when tapped.
  const current = found.find((e) => e.id === openId) ?? groups[0]?.[1][0]

  return (
    <div className="flex min-h-0 flex-1 flex-col border-line lg:grid lg:h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:border-l">
      <main className="flex min-h-0 flex-1 flex-col lg:h-svh">
        <header className="shrink-0 px-4 pt-6 pb-3 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="truncate text-[30px] leading-9 font-medium tracking-[-0.04em]">{view?.title ?? category?.name ?? 'Inbox'}</h1>
              <p className="mt-1 text-[14px] leading-5 text-mute">{found.length} of {emails.length} emails</p>
            </div>
            <Search value={query} onChange={setQuery} label="Search emails" />
          </div>
          <div role="group" aria-label="Filter by category" className="mt-4 flex gap-1.5 max-lg:-mx-4 max-lg:overflow-x-auto max-lg:px-4 lg:flex-wrap">
            <Chip name="All" count={emails.length} active={!view && !category} onClick={() => setParams({})} />
            {folders.map((c) => <Chip key={c.id} name={c.name} count={counts[c.id] ?? 0} active={category?.id === c.id} onClick={() => setParams({ category: c.id })}><Icon path={c.icon} className="size-3.5" /></Chip>)}
          </div>
        </header>

        <motion.div key={`${params.get('view')}-${category?.id}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }} className="min-h-0 flex-1 overflow-y-auto px-2 pb-8 sm:px-3">
          {groups.map(([name, list]) => (
            <section key={name} aria-label={name}>
              <h2 className="sticky top-0 z-10 flex justify-between bg-page px-3 pt-3 pb-1.5 text-[13px] leading-[18px] font-medium text-mute">
                <span className={name === 'Urgent' ? 'text-red' : ''}>{name}</span><span className="tabular-nums">{list.length}</span>
              </h2>
              <ul className="space-y-0.5">{list.map((e) => <Row key={e.id} email={e} active={current?.id === e.id} onClick={() => show(e.id)} />)}</ul>
            </section>
          ))}
          {!groups.length && (
            <div className="px-5 py-16 text-center text-[14px] text-mute">
              <p>{words ? `No emails match "${query.trim()}".` : 'Nothing left here.'}</p>
              <button type="button" onClick={() => { setQuery(''); if (!words) setParams({}) }} className="mt-2 font-medium text-ink underline-offset-4 hover:underline">{words ? 'Clear search' : 'Show all emails'}</button>
            </div>
          )}
        </motion.div>
      </main>

      <div className={`overflow-y-auto bg-paper lg:static lg:block lg:h-svh lg:border-l lg:border-line ${openId === null ? 'hidden' : 'fixed inset-0 z-20'}`}>
        {current && (
          <Reader
            key={current.id}
            email={current}
            onMove={(id) => change(current.id, { category: id })}
            onDone={() => { change(current.id, { done: !current.done }); show(null) }}
            onBack={() => show(null)}
          />
        )}
      </div>
    </div>
  )
}
