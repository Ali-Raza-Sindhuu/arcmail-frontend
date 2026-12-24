import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ease } from '../motion.jsx'
import { Avatar, Icon, icons } from '../ui.jsx'
import { Tag, lead, title, wrap } from './parts.jsx'

function Rows({ head, rows }) {
  return (
    <div className="w-full max-w-[32rem] rounded-[1.1rem] bg-paper shadow-sheet">
      <p className="border-b border-line px-5 py-3.5 text-[1.05rem] font-semibold">{head}</p>
      <ul className="p-2">
        {rows.map(([name, text, side, tone]) => (
          <li key={name + text} className="flex items-center gap-3 px-3 py-2.5 text-[1rem]">
            <Avatar name={name} className="size-9 rounded-[0.6rem] text-[0.95rem]" />
            <span className="min-w-0 flex-1 leading-[1.3rem]"><span className="block truncate font-semibold">{name}</span><span className="block truncate text-mute">{text}</span></span>
            {tone ? <Tag tone={tone}>{side}</Tag> : <span className="shrink-0 text-[0.9rem] text-mute">{side}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Score() {
  return (
    <div className="w-full max-w-[28rem] rounded-[1.1rem] bg-paper p-6 shadow-sheet">
      <div className="flex items-start justify-between gap-4"><div><p className="text-[1.15rem] font-semibold">Client demo moved to tomorrow</p><p className="text-mute">Nadia Rahman</p></div><Tag tone="red">Urgent</Tag></div>
      <p className="mt-5 flex justify-between border-t border-line pt-4 text-[1rem] font-semibold">Why it is urgent<span className="tabular-nums">90</span></p>
      <ul className="mt-2.5 space-y-2 text-[1rem] text-soft">
        {[['Needs a reply or action', 30], ['University, work or client', 20], ['Deadline within 24 hours', 40]].map(([reason, points]) => <li key={reason} className="flex justify-between gap-4">{reason}<span className="text-mute tabular-nums">+{points}</span></li>)}
      </ul>
    </div>
  )
}

function Reply() {
  return (
    <div className="w-full max-w-[30rem] rounded-[1.1rem] bg-paper p-6 text-[1.05rem] leading-[1.6rem] shadow-sheet">
      <div className="flex items-center justify-between"><span><span className="text-mute">To:</span> <span className="font-medium">Omar Siddiq</span></span><Tag><Icon path={icons.spark} className="size-4" />Draft ready</Tag></div>
      <p className="mt-4">Hi Omar, thanks. I will check the hours and write to you as soon as I am done. Best, Alex</p>
      <p className="mt-5 border-t border-line pt-4 text-[0.95rem] text-mute">Change any word before you copy it.</p>
    </div>
  )
}

function NewMail() {
  return (
    <div className="w-full max-w-[28rem] rounded-[1.1rem] bg-paper p-6 shadow-sheet">
      <div className="flex items-center justify-between gap-4 text-[1.05rem] font-semibold">Check for new emails<span aria-hidden="true" className="flex h-6 w-10 justify-end rounded-full bg-green p-0.5"><span className="size-5 rounded-full bg-white" /></span></div>
      <p className="mt-1 text-[1rem] text-mute">Every 5 minutes while ARCMAIL is open</p>
      <p className="mt-5 flex items-center gap-3 rounded-[0.8rem] bg-page p-3.5 text-[1rem]"><Icon path={icons.mail} className="size-5" /><span><span className="font-semibold">3 new emails.</span> 1 needs you.</span></p>
    </div>
  )
}

const features = [
  ['Priority', 'Urgent emails come first, and you can see why', <Score />],
  ['Things to do', 'One short sentence for every email that needs you', <Rows head="Things to do" rows={[['Nadia Rahman', 'Send Nadia your slides', 'Today', 'red'], ['Lena Fischer', 'Choose an interview time', 'Thursday', 'violet'], ['Omar Siddiq', 'Check the hours on the invoice', 'No date']]} />],
  ['Draft replies', 'A first answer is ready when an email needs one', <Reply />],
  ['Deadlines', 'Dates hidden in emails become a clear list', <Rows head="Due this week" rows={[['Nadia Rahman', 'Client demo', 'Tomorrow 10:00', 'red'], ['City Bank', 'Card payment', 'Wednesday'], ['Lena Fischer', 'Interview time', 'Thursday']]} />],
  ['Job tracker', 'Every application with its stage, details and next step', <Rows head="Jobs you applied for" rows={[['Northwind', 'Frontend Developer', 'Interview', 'violet'], ['Harbor Analytics', 'Data Visualization Engineer', 'In review', 'amber'], ['Pixelmint Studio', 'UI Developer', 'Offer', 'green'], ['Cedar Health', 'Junior Software Engineer', 'Applied', 'grey']]} />],
  ['New mail', 'New emails are read and sorted while you work', <NewMail />],
]

export default function Features() {
  const [open, setOpen] = useState(0)
  return (
    <section id="features" className={`${wrap} scroll-mt-20 pt-28 lg:pt-[9.5rem]`}>
      <h2 className={title}>Everything your<br />inbox was missing</h2>
      <p className={`mt-6 max-w-[42rem] ${lead}`}>Pick a feature to see what it looks like. All names and emails here are invented.</p>
      <div className="mt-10 grid gap-8 lg:mt-[4.2rem] lg:grid-cols-[minmax(0,26.8rem)_minmax(0,46.9rem)] lg:items-start lg:justify-between">
        <ul className="border-t border-edge">
          {features.map(([name, text], i) => (
            <li key={name} className="border-b border-edge">
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(i)} className={`block w-full py-[1.05rem] text-left text-[1.45rem] leading-[1.8rem] font-medium tracking-[-0.025em] transition-[padding,color] duration-300 ${open === i ? 'pl-3 text-ink' : 'pl-1 text-[#74777c] hover:text-ink'}`}>
                {name}
                <AnimatePresence initial={false}>
                  {open === i && <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} className="block overflow-hidden text-[1.05rem] leading-[1.6rem] font-normal tracking-normal text-mute"><span className="block pt-1">{text}</span></motion.span>}
                </AnimatePresence>
              </button>
            </li>
          ))}
        </ul>
        <div className="grid min-h-[26rem] place-items-center rounded-[1.9rem] bg-well p-4 lg:h-[32rem] lg:p-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={open} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease }} className="grid w-full place-items-center">{features[open][2]}</motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
