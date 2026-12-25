import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { isUnsure } from '../../lib/activity.js'
import { useApp } from '../../lib/store.jsx'
import { Open } from '../app/Open.jsx'
import { GroupChip, card, heading } from '../app/parts.jsx'
import { ease } from '../motion.jsx'
import Avatar from '../app/Avatar.jsx'

const FEW = 4

/* The emails on which the two models did not agree. The user is the third one, and the agent learns from the answer. */
export default function Unsure({ className = '' }) {
  const { emails, change } = useApp()
  const open = emails.filter(isUnsure)
  return (
    <section className={`flex flex-col bg-paper ${card} ${className}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h2 className={heading}>Which one is right?</h2>
        {open.length > FEW && <Link to="/inbox?status=unsure" className="shrink-0 text-[14px] font-medium underline underline-offset-4">Show all {open.length}</Link>}
      </div>
      <ul className="mt-3 grid gap-2 @4xl:grid-cols-2">
        <AnimatePresence initial={false} mode="popLayout">
          {open.slice(0, FEW).map((e) => (
            <motion.li key={e.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.3, ease }} className="rounded-[18px] bg-page p-3">
              <Open to={`/inbox?email=${e.id}`} className="group flex items-center gap-3">
                <Avatar name={e.sender} className="size-9 rounded-[11px] text-[14px]" />
                <span className="min-w-0"><span className="block truncate text-[14px] leading-5 font-medium underline-offset-4 group-hover:underline">{e.subject}</span><span className="block truncate text-[13px] leading-[18px] text-mute">{e.sender}</span></span>
              </Open>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {[e.group, e.otherGroup].map((g) => (
                  <button key={g.id} type="button" onClick={() => change(e.id, { category_id: g.id })} aria-label={`${e.subject}: ${g.path}`} className="flex max-w-full rounded-full bg-paper p-1 ring-1 ring-edge transition-shadow hover:ring-2 hover:ring-ink"><GroupChip group={g} className="!bg-transparent !text-[13px]" /></button>
                ))}
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  )
}
