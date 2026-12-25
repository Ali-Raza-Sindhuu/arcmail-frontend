import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useApp } from '../../lib/store.jsx'
import { Switch, card, heading } from '../app/parts.jsx'
import { ease } from '../motion.jsx'
import { Icon, icons } from '../ui.jsx'

export const text = 'mt-1.5 max-w-[72ch] text-[14px] leading-[21px] text-pretty'
export const link = 'font-medium text-ink underline underline-offset-4'

/* Saves settings by themselves. The first value is true for a moment after that, so the page can say so. */
export function useSaving() {
  const { saveSettings } = useApp()
  const [at, setAt] = useState(0)
  useEffect(() => {
    if (!at) return
    const timer = setTimeout(() => setAt(0), 2200)
    return () => clearTimeout(timer)
  }, [at])
  const save = async (patch) => {
    const done = await saveSettings(patch)
    if (done) setAt(Date.now())
    return done
  }
  return [at > 0, save]
}

/* One stop on the way of an email, or one thing about the account. */
export function Part({ id, name, saved = false, ground = 'bg-paper', className = '', children }) {
  return (
    <section id={id} aria-labelledby={`${id}-name`} className={`relative scroll-mt-5 ${ground} ${card} ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <h2 id={`${id}-name`} className={heading}>{name}</h2>
        <span role="status" className="shrink-0 text-[13px] leading-6 font-medium">
          <AnimatePresence>{saved && <motion.span initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease }} className="flex items-center gap-1.5"><Icon path={icons.check} className="size-3.5" />Saved</motion.span>}</AnimatePresence>
        </span>
      </div>
      {children}
    </section>
  )
}

/* A switch, and what it means. */
export function Toggle({ on, onChange, note, children }) {
  return (
    <Switch on={on} onChange={onChange}>
      <span><span className="block leading-5">{children}</span>{note && <span className={`mt-0.5 block text-[13px] leading-[18px] font-normal text-pretty text-mute`}>{note}</span>}</span>
    </Switch>
  )
}
