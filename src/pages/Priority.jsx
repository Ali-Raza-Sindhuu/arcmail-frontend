import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import Avatar from '../components/app/Avatar.jsx'
import { Open } from '../components/app/Open.jsx'
import { Check, Due, Marks, Page, Rolling, quiet } from '../components/app/parts.jsx'
import { ease } from '../components/motion.jsx'
import { Icon, icons } from '../components/ui.jsx'
import { byPoints, levels } from '../lib/inbox.js'
import { useApp } from '../lib/store.jsx'

const FEW = 5
const signs = { Critical: icons.bang, High: icons.up }

function EmailCard({ email, calm }) {
  const { change } = useApp()
  return (
    <motion.li layout exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.28, ease }} className={`relative flex items-start gap-2.5 rounded-[16px] p-3 transition-shadow hover:shadow-float ${calm ? 'bg-paper/60' : 'bg-paper shadow-[0_1px_2px_rgb(15_15_15/0.06)]'}`}>
      <Avatar name={email.sender} className="size-7 rounded-[8px] text-[12px]" />
      <div className="min-w-0 flex-1">
        <Open to={`/inbox?email=${email.id}`} title={email.subject} className={`block text-[14px] leading-5 after:absolute after:inset-0 after:rounded-[16px] ${calm ? 'truncate text-mute' : 'line-clamp-2'}`}>{email.todo ?? email.subject}</Open>
        {!calm && <p className="mt-2 flex flex-wrap items-center gap-1.5 empty:hidden"><Due email={email} /><Marks email={email} /></p>}
      </div>
      <Check email={email} onDone={() => change(email.id, { done: true })} className="relative z-10 -my-2 -mr-2" />
    </motion.li>
  )
}

function Lane({ level, emails }) {
  const [all, setAll] = useState(false)
  const shown = all ? emails : emails.slice(0, FEW)
  const hot = level.id === 'Critical' || level.id === 'High'
  return (
    <section aria-label={level.name} className="min-w-0">
      <h2 title={level.note} className="mb-3 flex items-center gap-2 border-t-[3px] pt-3 text-[15px] leading-6 font-normal" style={{ borderColor: level.color }}>
        {signs[level.id] && <span className={`grid size-5 place-items-center rounded-full ${level.tag}`}><Icon path={signs[level.id]} className="size-3 [stroke-width:2.8]" /></span>}{level.name}<Rolling value={emails.length} className="ml-auto text-mute tabular-nums" />
      </h2>
      <ul className="space-y-2"><AnimatePresence initial={false} mode="popLayout">{shown.map((e) => <EmailCard key={e.id} email={e} calm={!hot} />)}</AnimatePresence></ul>
      {!emails.length && <p className="rounded-[16px] border border-dashed border-edge px-4 py-5 text-center text-[14px] text-mute">Empty</p>}
      {emails.length > FEW && <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mt-3 text-[14px] font-medium underline underline-offset-4">{all ? 'Show fewer' : `${emails.length - FEW} more`}</button>}
    </section>
  )
}

/* The open emails as a board, one column for each level. It belongs to the page of all emails. */
export default function Priority() {
  const { emails } = useApp()
  useEffect(() => { document.title = 'Mail | ARCMAIL' }, [])
  const open = emails.filter((e) => e.read && !e.done)
  return (
    <Page name="Mail" action={<Link to="/inbox" className={quiet}><Icon path={icons.list} />Show as list</Link>}>
      <div className="grid gap-x-4 gap-y-7 md:grid-cols-2 @4xl:grid-cols-4">
        {levels.map((l) => <Lane key={l.id} level={l} emails={open.filter((e) => e.level === l.id).sort(byPoints)} />)}
      </div>
    </Page>
  )
}
