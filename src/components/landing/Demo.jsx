import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Avatar, Icon, LogoTile, icons } from '../ui.jsx'
import { ease } from '../motion.jsx'
import { Tag, Thread } from './parts.jsx'

const emails = [
  { id: 1, from: 'Nadia Rahman', when: 'Today at 9:12', subject: 'Client demo moved to tomorrow', tag: 'Urgent', tone: 'red', todo: 'Send Nadia your slides', due: 'today',
    text: 'Hi Alex,\nthe client asked to move the demo to tomorrow at 10 am. Can you send me your slides tonight, so I can put everything together?', to: 'Nadia Rahman', draft: 'Hi Nadia, no problem. I will send you my slides tonight, so you have time to put everything together. Best, Alex' },
  { id: 2, from: 'Lena Fischer', when: 'Yesterday at 16:40', subject: 'Interview invitation', tag: 'Urgent', tone: 'red', todo: 'Choose an interview time', due: 'Thursday',
    text: 'Hi Alex,\nthank you for applying. We would like to invite you to a 45-minute video interview. Please choose a time by Thursday.', to: 'Lena Fischer', draft: 'Hi Lena, thank you for the invitation. I am free on [day and time]. I look forward to our talk. Best regards, Alex' },
  { id: 3, from: 'Omar Siddiq', when: 'Yesterday at 11:05', subject: 'Can you review the invoice?', tag: 'Important', tone: 'amber', todo: 'Check the hours on the invoice',
    text: 'Hey, I put the invoice draft in the shared folder. Could you check the hours before I send it out?', to: 'Omar Siddiq', draft: 'Hi Omar, thanks. I will check the hours and write to you as soon as I am done. Best, Alex' },
]
const groups = [['Work', '#f4732a', 7], ['University', '#7a4be0', 4], ['Jobs', '#e6478c', 3], ['Newsletters', '#b9b9b3', 6]]

function Toast({ icon, color, title, text, className, delay }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay, duration: 0.5, ease }} className={`absolute z-10 hidden items-center gap-3 rounded-full bg-paper py-2.5 pr-5 pl-2.5 text-left shadow-float lg:flex ${className}`}>
      <span className={`grid size-[2.1rem] place-items-center rounded-full text-white ${color}`}><Icon path={icon} className="size-[1.15rem]" /></span>
      <span className="leading-[1.2rem]"><span className="block text-[0.95rem] font-semibold">{title}</span><span className="block text-[0.875rem] text-mute">{text}</span></span>
    </motion.div>
  )
}

export default function Demo() {
  const [open, setOpen] = useState(1)
  const [done, setDone] = useState([])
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
      <Toast icon={icons.copy} color="bg-green" title="Draft reply ready" text="For Nadia, client demo" className="top-[31rem] -left-[1.9rem]" delay={1.3} />
      <Toast icon={icons.clock} color="bg-violet" title="Interview time due Thursday" text="Northwind, Frontend Developer" className="right-[-1.9rem] bottom-[19.6rem]" delay={1.6} />
      <div ref={box} className="grid min-h-[34rem] overflow-hidden rounded-[1.35rem] bg-[#ececea] shadow-sheet lg:h-[47.9rem] lg:grid-cols-[19.2rem_1fr]">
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

        <div className="flex min-w-0 flex-col rounded-[1.1rem] bg-paper text-left max-lg:m-2 lg:my-0 lg:rounded-none">
          <div className="flex h-[3.6rem] items-center gap-1 border-b border-line px-4 text-soft">
            <span className="text-[1rem] font-medium text-ink">{email ? email.todo : 'All done'}</span>
            {email?.due && <Tag tone="violet" className="ml-2">Due {email.due}</Tag>}
            {email && <button type="button" onClick={() => finish(open)} className="ml-auto flex h-9 items-center gap-2 rounded-[0.6rem] px-3 text-[0.95rem] font-medium transition-colors hover:bg-page"><Icon path={icons.check} className="size-[1.05rem]" />Mark done</button>}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            {email ? (
              <motion.div key={email.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22, ease }} className="flex flex-1 flex-col gap-6">
                <Thread {...email} className="gap-6 lg:!px-7 lg:!pt-7 lg:!pb-5" />
              </motion.div>
            ) : (
              <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid flex-1 place-items-center text-center">
                <div><p className="text-[1.6rem] font-medium tracking-[-0.02em]">You have nothing to do</p><button type="button" onClick={() => { setDone([]); setOpen(1) }} className="mt-2 text-[1rem] text-mute underline underline-offset-4 hover:text-ink">Start the demo again</button></div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <p className="mt-5 text-center text-[0.95rem] text-soft">
        This is a working demo with invented emails. Open one, copy the draft,<span className="max-lg:hidden"> or press {[['J', 'next'], ['K', 'back'], ['E', 'done']].map(([k, what]) => <span key={k}><kbd className="mx-1 rounded-[0.35rem] bg-paper px-2 py-0.5 font-sans text-[0.85rem] font-medium shadow-[0_1px_2px_rgb(15_15_15/0.15)]">{k}</kbd>{what}</span>)}</span><span className="lg:hidden"> or mark it done.</span>
      </p>
    </div>
  )
}
