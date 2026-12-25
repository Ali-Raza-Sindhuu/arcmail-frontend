import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link, useSearchParams } from 'react-router-dom'
import Choice from '../components/Choice.jsx'
import { Check, Due, Page, Rolling } from '../components/app/parts.jsx'
import { ease } from '../components/motion.jsx'
import Avatar from '../components/app/Avatar.jsx'
import { Icon, icons } from '../components/ui.jsx'
import { byPoints, count, isDue, levels, waitsForReply } from '../lib/inbox.js'
import { useApp } from '../lib/store.jsx'

const views = { all: ['Everything', () => true], reply: ['Needs a reply', waitsForReply], due: ['Due soon', isDue] }
const FEW = 5

/* The two strongest reasons, in one line. */
const because = (email) => [...email.reasons].sort((a, b) => Math.abs(b.points) - Math.abs(a.points)).slice(0, 2).map((r) => r.label).join('. ')

function EmailCard({ email }) {
  const { change } = useApp()
  const why = because(email)
  return (
    <motion.li layout exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.28, ease }} className="relative rounded-[16px] bg-paper p-3.5 shadow-[0_1px_2px_rgb(15_15_15/0.06)] transition-shadow hover:shadow-float">
      <p className="flex items-center gap-2.5 text-[13px] leading-[18px] text-mute">
        <Avatar name={email.sender} className="size-7 rounded-[8px] text-[12px]" /><span className="truncate font-medium text-soft">{email.sender}</span>
        <Check email={email} onDone={() => change(email.id, { done: true })} className="relative z-10 -my-2 -mr-2.5 ml-auto" />
      </p>
      <Link to={`/inbox?email=${email.id}`} className="mt-2.5 block text-[14px] leading-[21px] font-medium text-pretty after:absolute after:inset-0 after:rounded-[16px]">{email.todo ?? email.subject}</Link>
      {why && <p className="mt-1 text-[13px] leading-[18px] text-mute">{why}</p>}
      {(email.dueWhen || email.draft || email.warning) && (
        <p className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <Due email={email} />
          {email.draft && <span className="flex items-center gap-1 rounded-[7px] bg-well px-2 py-0.5 text-[12px] leading-[18px] font-medium text-ink"><Icon path={icons.pen} className="size-3" />Reply ready</span>}
          {email.warning && <span className="flex items-center gap-1 rounded-[7px] bg-well px-2 py-0.5 text-[12px] leading-[18px] font-medium text-ink"><Icon path={icons.alert} className="size-3" />Be careful</span>}
        </p>
      )}
    </motion.li>
  )
}

/* One level of priority. Its number and the fading line are the ones from the steps on the home page. */
function Lane({ level, emails }) {
  const [all, setAll] = useState(false)
  const shown = all ? emails : emails.slice(0, FEW)
  return (
    <section aria-label={level.name} className="min-w-0">
      <h2 className="flex items-center gap-2 border-t-2 pt-3 text-[15px] leading-6 font-normal" style={{ borderColor: level.color }}>{level.name}<Rolling value={emails.length} className="ml-auto text-mute tabular-nums" /></h2>
      <p className="mb-3 text-[13px] leading-[18px] text-mute">{level.note}</p>
      <ul className="space-y-2"><AnimatePresence initial={false} mode="popLayout">{shown.map((e) => <EmailCard key={e.id} email={e} />)}</AnimatePresence></ul>
      {!emails.length && <p className="rounded-[1.2rem] border border-dashed border-edge px-4 py-6 text-center text-[14px] text-mute">Nothing here</p>}
      {emails.length > FEW && <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mt-3 text-[14px] font-medium underline underline-offset-4">{all ? 'Show fewer' : `Show ${emails.length - FEW} more`}</button>}
    </section>
  )
}

export default function Priority() {
  const { emails } = useApp()
  const [params, setParams] = useSearchParams()
  useEffect(() => { document.title = 'Priority | ARCMAIL' }, [])
  const view = views[params.get('show')] ? params.get('show') : 'all'
  const open = emails.filter((e) => e.read && !e.done)
  const found = open.filter(views[view][1])
  const critical = open.filter((e) => e.level === 'Critical').length
  const replies = open.filter(waitsForReply).length
  const lead = !open.length ? 'There is no open email. New ones are ranked as soon as I read them.'
    : `${critical ? `${count(critical, 'email is', 'emails are')} critical` : 'Nothing is critical'}${replies ? `, and ${count(replies, 'person waits', 'people wait')} for your answer` : ''}. Every place comes from points, and each email tells you its reasons.`
  return (
    <Page name="Priority" lead={lead} action={<Choice label="Show" ground="bg-well" options={Object.entries(views).map(([id, [name]]) => [id, name])} value={view} onPick={(id) => setParams(id === 'all' ? {} : { show: id }, { replace: true })} />}>
      <div key={view} className="grid gap-x-4 gap-y-7 md:grid-cols-2 xl:grid-cols-4">
        {levels.map((l) => <Lane key={l.id} level={l} emails={found.filter((e) => e.level === l.id).sort(byPoints)} />)}
      </div>
    </Page>
  )
}
