import { AnimatePresence, motion } from 'motion/react'
import { count } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import { card, heading, primary, quiet } from '../app/parts.jsx'
import { ease } from '../motion.jsx'
import Avatar from '../app/Avatar.jsx'

/* What the user does again and again by hand. The agent offers to take it over. */
export default function Ideas({ ideas, onTake, onDrop, className = '' }) {
  const { shelf } = useApp()
  const tell = ({ sender, emails, actions }) => (actions.done
    ? `You mark every email from ${sender} as done, ${emails.length} so far, and none had something to do for you.`
    : `You moved ${count(emails.length, 'email')} from ${sender} to ${shelf.byId[actions.category_id]?.path ?? 'another category'}.`)
  return (
    <section className={`flex flex-col bg-paper ${card} ${className}`}>
      <h2 className={heading}>I noticed something</h2>
      <ul className="mt-3 space-y-2">
        <AnimatePresence initial={false} mode="popLayout">
          {ideas.map((idea) => (
            <motion.li key={idea.key} layout exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.3, ease }} className="rounded-[16px] bg-page p-3">
              <div className="flex items-start gap-3">
                <Avatar name={idea.sender} className="size-9 rounded-[11px] text-[14px]" />
                <p className="min-w-0 text-[14px] leading-5 text-pretty">{tell(idea)}</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => onTake(idea)} className={`${primary} !h-9 !text-[13px]`}>Always do this</button>
                <button type="button" onClick={() => onDrop(idea)} className={`${quiet} !h-9 !text-[13px]`}>No, thanks</button>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </section>
  )
}
