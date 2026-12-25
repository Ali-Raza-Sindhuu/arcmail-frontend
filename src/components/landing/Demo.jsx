import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { emails } from '../../data/demo.js'
import { Avatar, Icon, LogoTile, icons } from '../ui.jsx'
import { ease } from '../motion.jsx'
import Chat from './Chat.jsx'
import { Tag } from './parts.jsx'

const groups = [['Work', '#f4732a', 7], ['University', '#7a4be0', 4], ['Jobs', '#e6478c', 3], ['Newsletters', '#b9b9b3', 6]]

function Toast({ icon, color, title, text, className, delay }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0, transition: { delay, duration: 0.5, ease } }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.25 }} className={`absolute z-10 hidden items-center gap-3 rounded-full bg-paper py-2.5 pr-5 pl-2.5 text-left shadow-float lg:flex ${className}`}>
      <span className={`grid size-[2.1rem] place-items-center rounded-full text-white ${color}`}><Icon path={icon} className="size-[1.15rem]" /></span>
      <span className="leading-[1.2rem]"><span className="block text-[0.95rem] font-semibold">{title}</span><span className="block text-[0.875rem] text-mute">{text}</span></span>
    </motion.div>
  )
}

export default function Demo() {
  const [open, setOpen] = useState(1)
  const [done, setDone] = useState([])
  // What was written in each chat, by email id.
  const [chats, setChats] = useState({})
  const box = useRef(null)
  const left = emails.filter((e) => !done.includes(e.id))
  const email = emails.find((e) => e.id === open)

  const finish = (id) => {
    const rest = left.filter((e) => e.id !== id)
    setDone([...done, id])
    setOpen(rest[0]?.id ?? null)
  }

  useEffect(() => {
    const press = (e) => {
      const seen = box.current?.getBoundingClientRect()
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select') || !seen || seen.bottom < 80 || seen.top > innerHeight - 80) return
      const at = left.findIndex((x) => x.id === open)
      if (e.key === 'j' && left[at + 1]) setOpen(left[at + 1].id)
      if (e.key === 'k' && left[at - 1]) setOpen(left[at - 1].id)
      if (e.key === 'e' && open) finish(open)
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  })

  return (
    <div className="relative">
      {/* These lie over the messages, so they leave with the visitor's first message. */}
      <AnimatePresence>
        {!Object.keys(chats).length && [
          <Toast key="draft" icon={icons.copy} color="bg-green" title="Draft reply ready" text="For Nadia, client demo" className="top-[31rem] -left-[1.9rem]" delay={1.3} />,
          <Toast key="date" icon={icons.clock} color="bg-violet" title="Interview time due Thursday" text="Northwind, Frontend Developer" className="right-[-1.9rem] bottom-[19.6rem]" delay={1.6} />,
        ]}
      </AnimatePresence>
      <div ref={box} className="grid min-h-[34rem] max-lg:grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[1.35rem] bg-[#ececea] shadow-sheet lg:h-[47.9rem] lg:grid-cols-[19.2rem_1fr] lg:grid-rows-[minmax(0,1fr)]">
        <div className="flex flex-col p-3.5 max-lg:pb-0">
          <div className="flex h-9 items-center gap-2.5 px-2 text-[1.05rem] font-semibold"><LogoTile className="size-[1.6rem] rounded-[0.45rem]" />ARCMAIL</div>
          <div className="mt-3 flex h-[2.3rem] items-center gap-2.5 rounded-[0.7rem] bg-paper px-3 text-[1rem] font-medium shadow-[0_1px_2px_rgb(15_15_15/0.06)]">
            <Icon path={icons.list} className="size-[1.1rem]" />To do<span className="ml-auto rounded-[0.4rem] bg-ink px-1.5 text-[0.85rem] leading-[1.35rem] text-white tabular-nums">{left.length}</span>
          </div>
          <ul className="mt-1.5 space-y-0.5">
            <AnimatePresence initial={false}>
              {left.map((e) => (
                <motion.li key={e.id} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25, ease }} className="overflow-hidden">
                  <button type="button" aria-current={open === e.id} onClick={() => setOpen(e.id)} className={`flex w-full items-center gap-2.5 rounded-[0.7rem] px-2.5 py-2 text-left transition-colors ${open === e.id ? 'bg-[#dededb]' : 'hover:bg-[#e3e3e0]'}`}>
                    <Avatar name={e.from} className="size-[1.9rem] rounded-[0.5rem] text-[0.85rem]" />
                    <span className="min-w-0 leading-[1.2rem]"><span className="block truncate text-[0.95rem] font-medium">{e.todo}</span><span className="block text-[0.85rem] text-mute">{e.from.split(' ')[0]}{e.due && `, due ${e.due}`}</span></span>
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <div className="mt-5 hidden px-3 lg:block">
            <p className="text-[0.9rem] text-mute">What your emails are about</p>
            <ul className="mt-2 space-y-[0.7rem] text-[1rem] text-soft">
              {groups.map(([name, color, n]) => <li key={name} className="flex items-center gap-2.5"><span className="h-4 w-[3px] rounded-full" style={{ background: color }} />{name}<span className="ml-auto text-[0.9rem] text-mute tabular-nums">{n}</span></li>)}
            </ul>
          </div>
          <div className="mt-auto hidden rounded-[0.9rem] bg-paper p-3.5 lg:block">
            <p className="text-[1rem] font-semibold">21 emails can wait</p>
            <p className="mt-1 text-[0.9rem] leading-[1.3rem] text-mute">Newsletters, offers and notes that need nothing from you.</p>
          </div>
        </div>

        <div className="flex min-h-0 min-w-0 flex-col rounded-[1.1rem] bg-paper text-left max-lg:m-2 lg:my-0 lg:rounded-none">
          {/* On a phone the date goes under the task, and the button is only its icon, so nothing is squeezed. */}
          <div className="flex items-center gap-1 border-b border-line px-4 text-soft max-sm:justify-between max-sm:gap-3 max-sm:py-3 sm:h-[3.6rem]">
            <div className="min-w-0 sm:contents">
              <span className="text-[1rem] font-medium text-ink max-sm:block max-sm:leading-[1.35rem]">{email ? email.todo : 'All done'}</span>
              {email?.due && <Tag tone="violet" className="max-sm:mt-1.5 sm:ml-2">Due {email.due}</Tag>}
            </div>
            {email && <button type="button" onClick={() => finish(open)} className="flex items-center gap-2 rounded-[0.6rem] text-[0.95rem] font-medium transition-colors hover:bg-page max-sm:size-10 max-sm:shrink-0 max-sm:justify-center max-sm:border max-sm:border-line sm:ml-auto sm:h-9 sm:px-3"><Icon path={icons.check} className="size-[1.05rem]" /><span className="max-sm:sr-only">Mark done</span></button>}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            {email ? (
              <motion.div key={email.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22, ease }} className="flex min-h-0 flex-1 flex-col">
                <Chat {...email} said={chats[email.id] ?? []} setSaid={(add) => setChats((all) => ({ ...all, [email.id]: add(all[email.id] ?? []) }))} className="lg:!px-7 lg:!pt-7 lg:!pb-5" />
              </motion.div>
            ) : (
              <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid flex-1 place-items-center text-center">
                <div><p className="text-[1.6rem] font-medium tracking-[-0.02em]">You have nothing to do</p><button type="button" onClick={() => { setDone([]); setChats({}); setOpen(1) }} className="mt-2 text-[1rem] text-mute underline underline-offset-4 hover:text-ink">Start the demo again</button></div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <p className="mt-5 text-center text-[0.95rem] text-soft">
        Try it: change the draft and send it. The emails are invented and the answers are ready-made.<span className="max-lg:hidden"> Keys: {[['J', 'next'], ['K', 'back'], ['E', 'done']].map(([k, what]) => <span key={k}><kbd className="mx-1 rounded-[0.35rem] bg-paper px-2 py-0.5 font-sans text-[0.85rem] font-medium shadow-[0_1px_2px_rgb(15_15_15/0.15)]">{k}</kbd>{what}</span>)}</span>
      </p>
    </div>
  )
}
