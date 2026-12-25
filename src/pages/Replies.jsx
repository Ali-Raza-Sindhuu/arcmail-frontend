import { useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Choice from '../components/Choice.jsx'
import { Body } from '../components/app/Reader.jsx'
import ReplyDesk, { History } from '../components/app/ReplyDesk.jsx'
import { Due, Split, bar, quiet } from '../components/app/parts.jsx'
import Avatar from '../components/app/Avatar.jsx'
import { GmailMark, Icon, icons } from '../components/ui.jsx'
import { count } from '../lib/inbox.js'
import { desks, sortReplies } from '../lib/replies.js'
import { useApp } from '../lib/store.jsx'

function Row({ item: { reply, email }, active, onClick }) {
  const name = email?.sender ?? reply.to_name
  return (
    <li>
      <button type="button" aria-current={active} onClick={onClick} className={`flex w-full gap-3 rounded-[14px] px-3 py-3 text-left transition-colors ${active ? 'bg-paper shadow-[0_1px_2px_rgb(15_15_15/0.08)]' : 'hover:bg-[#e0e0e0]'}`}>
        <Avatar name={name} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-[13px] leading-[18px] text-soft"><span className="truncate">{name}</span><span className="ml-auto shrink-0 text-mute first-letter:uppercase">{reply ? reply.when : email.time}</span></span>
          <span className="flex items-center gap-2"><span className="min-w-0 flex-1 truncate text-[14px] leading-[21px] font-medium">{email?.subject ?? reply.subject}</span>{email && reply?.status === 'waiting' && <Due email={email} />}</span>
          <span className="block truncate text-[13px] leading-[19px] text-mute">{reply ? reply.text.replace(/\s+/g, ' ') : 'No reply written yet'}</span>
        </span>
      </button>
    </li>
  )
}

/* The one permission that lets something leave. It is asked for here, where people see what it is about. */
function Sending() {
  const { user: { gmail }, stopSending } = useApp()
  if (!gmail?.active) return null
  return gmail.can_send ? (
    <div className="flex items-center gap-3 rounded-[16px] bg-[#e0e0e0] px-4 py-3 text-[13px] leading-[18px] text-soft">
      <GmailMark className="h-3.5 w-[18px]" /><p className="min-w-0 flex-1">I send what you approve, from {gmail.address}.</p>
      <button type="button" onClick={stopSending} className="shrink-0 font-medium text-ink underline underline-offset-4">Stop</button>
    </div>
  ) : (
    <div className="rounded-[18px] bg-paper p-4 text-[14px] leading-[21px] shadow-[0_1px_2px_rgb(15_15_15/0.06)]">
      <p className="font-medium">Should I send what you approve?</p>
      <p className="mt-1 text-[13px] leading-[19px] text-mute">Now I can only read, so you copy each reply and send it yourself. Google asks you for one more permission. Nothing leaves without your click.</p>
      <a href="/api/gmail/connect?send=true" className={`mt-3 ${quiet} !h-9 !px-3.5 !text-[13px]`}><GmailMark className="h-3 w-4" />Allow sending</a>
    </div>
  )
}

/* Every reply on its way: waiting for the user, approved, sent, or thrown away. */
export default function Replies() {
  const { emails, replies } = useApp()
  const [params, setParams] = useSearchParams()
  useEffect(() => { document.title = 'Replies | ARCMAIL' }, [])
  const lists = sortReplies(emails, replies)
  const openKey = params.get('open')
  // After a decision a reply moves to another tab. It stays open, so people see what became of it.
  const all = desks.flatMap((d) => lists[d.id].map((item) => ({ ...item, desk: d.id })))
  const opened = all.find((item) => item.key === openKey)
  const desk = desks.find((d) => d.id === params.get('show')) ?? desks[0]
  const found = lists[desk.id]
  // Wide screens show a reply before anybody picked one. It has to stay, too.
  const shown = useRef(null)
  const stays = shown.current?.desk === desk.id && all.find((item) => item.key === shown.current.key)
  const current = opened ?? (stays || found[0])
  useEffect(() => { shown.current = current ? { key: current.key, desk: desk.id } : null })
  const next = current && lists.waiting.find((item) => item.key !== current.key)
  const set = (next, options) => setParams((now) => { const all = new URLSearchParams(now); for (const [key, value] of Object.entries(next)) value ? all.set(key, value) : all.delete(key); return all }, options)

  return (
    <Split
      open={Boolean(opened)}
      detail={current ? (
        <article key={current.email?.id ?? current.key} className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className={bar}>
            <button type="button" onClick={() => set({ open: null }, { replace: true })} className="flex h-10 items-center gap-1 rounded-[10px] pr-3 text-[14px] font-medium lg:hidden"><Icon path={icons.back} />Back</button>
            {current.email && <Link to={`/inbox?email=${current.email.id}`} className="ml-auto flex h-9 items-center gap-2 rounded-[10px] px-3 text-[14px] font-medium transition-colors hover:bg-page"><Icon path={icons.mail} />Show the email</Link>}
            {current.email?.url && <a href={current.email.url} target="_blank" rel="noopener noreferrer" className="flex h-9 items-center gap-2 rounded-[10px] px-3 text-[14px] font-medium transition-colors hover:bg-page"><GmailMark className="h-3 w-4" /><span className="max-sm:hidden">Open in Gmail</span></a>}
          </div>
          <div className="relative min-h-0 flex-1 overflow-y-auto px-5 pt-6 pb-28 lg:px-8">
            <div className="flex items-center gap-3 text-[14px] leading-5">
              <Avatar name={current.email?.sender ?? current.reply.to_name} className="size-10 rounded-[12px] text-[15px]" />
              <span className="min-w-0"><span className="block truncate font-medium">{current.email?.sender ?? current.reply.to_name}</span><span className="block truncate text-[13px] text-mute">{current.email?.summary ?? 'This email is no longer in ARCMAIL'}</span></span>
            </div>
            <h2 className="mt-5 text-[20px] leading-7 font-normal tracking-[-0.035em] text-balance">{current.email?.subject ?? current.reply.subject}</h2>
            {current.email && <div className="mt-5 mb-7 rounded-[18px] bg-page px-5 pt-4 pb-5"><p className="text-[13px] leading-[18px] text-mute">{current.email.sender.split(' ')[0]} wrote {current.email.time}</p><Body email={current.email} className="mt-1.5" /></div>}
            {!current.email && <div className="h-7" />}
            <ReplyDesk email={current.email} reply={current.reply} />
            {current.reply && !lists.waiting.some((item) => item.key === current.key) && next && <button type="button" onClick={() => set({ open: next.key, show: null })} className={`mt-4 ${quiet}`}>Next: {next.email?.sender ?? next.reply.to_name}<Icon path={icons.next} /></button>}
            {current.reply && <History reply={current.reply} />}
          </div>
        </article>
      ) : <div className="m-auto max-w-[34ch] p-8 text-center text-[14px] leading-[21px] text-pretty text-mute">{desk.empty}</div>}
    >
      <header className="shrink-0 px-4 pt-5 pb-3 lg:px-5">
        <div className="flex items-baseline justify-between gap-4"><h1 className="text-[20px] leading-7 font-normal tracking-[-0.03em]">Replies</h1><p role="status" className="text-[13px] text-mute">{lists.waiting.length ? count(lists.waiting.length, 'answer needs', 'answers need') : 'Nothing needs'} you</p></div>
        <Choice label="Replies" ground="bg-[#dcdcdc]" className="mt-3 !text-[13px]" options={desks.map((d) => [d.id, d.name])} value={desk.id} onPick={(id) => set({ show: id === 'waiting' ? null : id, open: null }, { replace: true })} />
      </header>
      <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto px-2 pb-28 lg:pb-3">
        <ul className="space-y-0.5">{found.map((item) => <Row key={item.key} item={item} active={current?.key === item.key} onClick={() => set({ open: item.key })} />)}</ul>
        {!found.length && <p className="mx-auto max-w-[34ch] px-5 py-14 text-center text-[14px] leading-[21px] text-pretty text-mute">{desk.empty}</p>}
        <div className="mt-auto px-2 pt-6"><Sending /></div>
      </div>
    </Split>
  )
}
