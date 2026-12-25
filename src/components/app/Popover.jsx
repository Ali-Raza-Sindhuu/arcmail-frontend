import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useApp } from '../../lib/store.jsx'
import { ease } from '../motion.jsx'
import CategoryIcon from './CategoryIcon.jsx'

/* A button that opens a small panel below it. On phones the panel stands above the dock, where a thumb can reach it.
   `children` gets a function that closes the panel. */
export default function Popover({ button, look, label, align = 'left', children }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  useEffect(() => {
    if (!open) return
    const outside = (e) => { if (!box.current?.contains(e.target)) setOpen(false) }
    const escape = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      box.current.querySelector('button').focus()
    }
    addEventListener('pointerdown', outside)
    addEventListener('focusin', outside)
    addEventListener('keydown', escape)
    return () => {
      removeEventListener('pointerdown', outside)
      removeEventListener('focusin', outside)
      removeEventListener('keydown', escape)
    }
  }, [open])
  return (
    <div ref={box} className="relative">
      <button type="button" data-popover="" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)} className={look}>{button}</button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.22, ease }}
            className={`absolute top-full z-30 mt-2 max-h-[min(25rem,62svh)] w-[280px] overflow-y-auto rounded-[18px] bg-paper p-1.5 text-ink shadow-sheet ring-1 ring-ink/5 max-sm:fixed max-sm:inset-x-3 max-sm:top-auto max-sm:bottom-[5.25rem] max-sm:z-40 max-sm:w-auto ${align === 'right' ? 'sm:right-0' : 'sm:left-0'}`}
          >
            {children(() => setOpen(false))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function Option({ active, onClick, icon, count, indent, children }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className={`flex h-9 w-full items-center gap-2.5 rounded-[12px] px-3 text-left text-[14px] transition-colors max-sm:h-11 ${active ? 'bg-well font-medium' : 'text-soft hover:bg-page hover:text-ink'} ${indent ? 'pl-[2.4rem]' : ''}`}>
      {icon}<span className="min-w-0 truncate">{children}</span>
      {count !== undefined && <span className="ml-auto pl-2 text-[13px] text-mute tabular-nums">{count}</span>}
    </button>
  )
}

/* All categories with their subcategories. `counts` is optional: how many emails each one has. */
export function GroupOptions({ value, onPick, counts }) {
  const { shelf } = useApp()
  return shelf.mains.map((main) => (
    <div key={main.id}>
      <Option active={value === main.id} onClick={() => onPick(main.id)} count={counts?.[main.id]} icon={<span className={`grid size-6 shrink-0 place-items-center rounded-full ${main.look.chip}`}><CategoryIcon name={main.icon} className="size-3.5" /></span>}>{main.name}</Option>
      {main.parts.map((part) => <Option key={part.id} indent active={value === part.id} onClick={() => onPick(part.id)} count={counts?.[part.id]}>{part.name}</Option>)}
    </div>
  ))
}
