import { useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ease, useAutoplay, useMedia, useSteps } from '../motion.jsx'
import { Avatar, Icon, icons } from '../ui.jsx'
import { Tag, lead, title, wrap } from './parts.jsx'

const TIME = 5200
const pop = { initial: { opacity: 0, scale: 0.7 }, animate: { opacity: 1, scale: 1 }, transition: { type: 'spring', stiffness: 460, damping: 22 } }
const sheet = 'w-full rounded-[1.1rem] bg-paper shadow-sheet'

function Rows({ head, rows, layout }) {
  return (
    <div className={`${sheet} max-w-[32rem]`}>
      <p className="border-b border-line px-5 py-3.5 text-[1.05rem] font-semibold">{head}</p>
      <ul className="p-2">
        {rows.map(([name, text, side, tone], i) => (
          <motion.li
            key={name} layout={layout} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease, delay: 0.1 + i * 0.1, layout: { type: 'spring', stiffness: 260, damping: 26 } }}
            className="flex items-center gap-3 px-3 py-2.5 text-[1rem]"
          >
            <Avatar name={name} className="size-9 rounded-[0.6rem] text-[0.95rem]" />
            <span className="min-w-0 flex-1 leading-[1.3rem]">
              <span className="block truncate font-semibold">{name}</span>
              <motion.span key={text} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="block truncate text-mute">{text}</motion.span>
            </span>
            {side && <motion.span key={side} {...pop} className="shrink-0">{tone ? <Tag tone={tone}>{side}</Tag> : <span className="text-[0.9rem] text-mute">{side}</span>}</motion.span>}
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

/* The points come in one by one until the email is critical. */
function Score() {
  const step = useSteps(4, 480, 600)
  const reasons = [['Needs a reply or action', 30], ['Work comes first', 20], ['Deadline within 24 hours', 40]]
  const points = reasons.slice(0, step).reduce((sum, r) => sum + r[1], 0)
  return (
    <div className={`${sheet} max-w-[28rem] p-6`}>
      <div className="flex min-h-[3.4rem] items-start justify-between gap-4"><div><p className="text-[1.15rem] font-semibold">Client demo moved to tomorrow</p><p className="text-mute">Nadia Rahman</p></div>{step > 3 && <motion.span {...pop}><Tag tone="red">Critical</Tag></motion.span>}</div>
      <p className="mt-5 flex justify-between border-t border-line pt-4 text-[1rem] font-semibold">Why it is critical<motion.span key={points} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }} className="tabular-nums">{points}</motion.span></p>
      <ul className="mt-2.5 space-y-2 text-[1rem] text-soft">
        {reasons.map(([reason, value], i) => <motion.li key={reason} initial={false} animate={{ opacity: step > i ? 1 : 0, x: step > i ? 0 : -12 }} transition={{ duration: 0.4, ease }} className="flex justify-between gap-4">{reason}<span className="text-mute tabular-nums">+{value}</span></motion.li>)}
      </ul>
    </div>
  )
}

/* Every subject turns into one short task. */
function Todo() {
  const step = useSteps(3, 520, 800)
  const rows = [['Nadia Rahman', 'Client demo moved to tomorrow', 'Send Nadia your slides', 'Today', 'red'], ['Lena Fischer', 'Interview invitation', 'Choose an interview time', 'Thursday', 'violet'], ['Omar Siddiq', 'Invoice for December', 'Check the hours on the invoice', 'No date']]
  return <Rows head="Things to do" rows={rows.map(([name, subject, task, ...due], i) => (step > i ? [name, task, ...due] : [name, subject]))} />
}

/* The draft is written word by word. */
const draft = 'Hi Omar, thanks. I will check the hours and write to you as soon as I am done. Best, Alex'.split(' ')
function Reply() {
  const step = useSteps(draft.length, 70, 500)
  const ready = step === draft.length
  return (
    <div className={`${sheet} max-w-[30rem] p-6 text-[1.05rem] leading-[1.6rem]`}>
      <div className="flex items-center justify-between"><span><span className="text-mute">To:</span> <span className="font-medium">Omar Siddiq</span></span><motion.span key={ready} {...pop}><Tag tone={ready ? 'green' : 'grey'}><Icon path={icons.spark} className="size-4" />{ready ? 'Draft ready' : 'Writing'}</Tag></motion.span></div>
      <p className="mt-4">{draft.map((word, i) => <span key={i} className={`transition-opacity duration-300 ${i < step ? '' : 'opacity-0'}`}>{word} </span>)}</p>
      <p className="mt-5 border-t border-line pt-4 text-[0.95rem] text-mute">Change any word. It waits for your yes.</p>
    </div>
  )
}

/* The emails come in any order and are sorted by date. */
function Deadlines() {
  const step = useSteps(1, 0, 1300)
  const rows = [['City Bank', 'Card payment', 'Wednesday'], ['Lena Fischer', 'Interview time', 'Thursday'], ['Nadia Rahman', 'Client demo', 'Tomorrow 10:00', 'red']]
  return <Rows layout head="Due this week" rows={step ? [rows[2], rows[0], rows[1]] : rows} />
}

/* The first application moves on to its next stage. */
function JobList() {
  const step = useSteps(2, 900, 1000)
  const stage = [['Applied', 'grey'], ['In review', 'amber'], ['Interview', 'violet']][step]
  return <Rows head="Jobs you applied for" rows={[['Northwind', 'Frontend Developer', ...stage], ['Harbor Analytics', 'Data Visualization Engineer', 'In review', 'amber'], ['Pixelmint Studio', 'UI Developer', 'Offer', 'green'], ['Cedar Health', 'Junior Software Engineer', 'Applied', 'grey']]} />
}

/* The switch goes on and the first new emails arrive. */
function NewMail() {
  const step = useSteps(2, 700, 600)
  return (
    <div className={`${sheet} max-w-[28rem] p-6`}>
      <div className="flex items-center justify-between gap-4 text-[1.05rem] font-semibold">Check for new emails<span aria-hidden="true" className={`flex h-6 w-10 rounded-full p-0.5 transition-colors duration-300 ${step ? 'bg-green' : 'bg-[#b4b5b1]'}`}><span className={`size-5 rounded-full bg-white transition-transform duration-300 ${step ? 'translate-x-4' : ''}`} /></span></div>
      <p className="mt-1 text-[1rem] text-mute">Every 5 minutes while ARCMAIL is open</p>
      <motion.p initial={false} animate={{ opacity: step > 1 ? 1 : 0, y: step > 1 ? 0 : -14, scale: step > 1 ? 1 : 0.96 }} transition={{ type: 'spring', stiffness: 300, damping: 24 }} className="mt-5 flex items-center gap-3 rounded-[0.8rem] bg-page p-3.5 text-[1rem]"><Icon path={icons.mail} className="size-5" /><span><span className="font-semibold">3 new emails.</span> 1 needs you.</span></motion.p>
    </div>
  )
}

const features = [
  ['Priority', 'Urgent emails come first, and you can see why', icons.alert, Score],
  ['Things to do', 'One short sentence for every email that needs you', icons.list, Todo],
  ['Draft replies', 'A first answer is ready when an email needs one', icons.spark, Reply],
  ['Deadlines', 'Dates hidden in emails become a clear list', icons.clock, Deadlines],
  ['Job tracker', 'Every application with its stage, details and next step', icons.jobs, JobList],
  ['New mail', 'New emails are read and sorted while you work', icons.mail, NewMail],
]

/* On a desktop the features take turns. On phones, where the list is above the picture, the visitor picks. */
export default function Features() {
  const area = useRef(null)
  const { turn, running, go, wait } = useAutoplay(area, TIME, useMedia('(min-width: 1024px)'))
  const at = turn % features.length
  const [, text, , Picture] = features[at]
  return (
    <section id="features" className={`${wrap} scroll-mt-20 pt-28 lg:pt-[9.5rem]`}>
      <h2 className={title}>Everything your<br />inbox was missing</h2>
      <p className={`mt-6 max-w-[42rem] ${lead}`}>Pick a feature to see what it looks like. All names and emails here are invented.</p>
      <div ref={area} {...wait} className="mt-10 grid gap-3 lg:mt-[3.4rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:gap-[1.6rem]">
        <ul className="isolate grid gap-1.5 max-lg:grid-cols-2 lg:gap-1">
          {features.map(([name, about, icon], i) => (
            <li key={name} className="flex">
              <button type="button" aria-pressed={at === i} onClick={() => go(i)} className={`group relative flex w-full items-center gap-2.5 rounded-[0.9rem] p-2 text-left transition-colors lg:gap-4 lg:rounded-[1.3rem] lg:px-4 lg:py-[0.85rem] ${at === i ? '' : 'max-lg:bg-well/60 lg:hover:bg-well/70'}`}>
                {at === i && <motion.span layoutId="feature" transition={{ type: 'spring', stiffness: 340, damping: 34 }} className="absolute inset-0 rounded-[0.9rem] bg-paper shadow-float lg:rounded-[1.3rem]" />}
                <span className={`relative z-10 grid size-9 shrink-0 place-items-center rounded-[0.65rem] transition-colors duration-300 lg:size-[3rem] lg:rounded-[0.9rem] ${at === i ? 'bg-ink text-white' : 'bg-well text-soft'}`}><Icon path={icon} className="size-[1.1rem] lg:size-[1.3rem]" /></span>
                <span className="relative z-10 min-w-0 flex-1">
                  <span className={`block text-[0.95rem] leading-5 font-medium tracking-[-0.015em] transition-colors duration-300 lg:text-[1.65rem] lg:leading-[2rem] lg:tracking-[-0.03em] ${at === i ? 'text-ink' : 'text-soft'}`}>{name}</span>
                  <span className="mt-0.5 block text-[1.05rem] leading-[1.5rem] text-mute max-lg:hidden">{about}</span>
                </span>
                {at === i && running && <span aria-hidden="true" style={{ animationDuration: `${TIME}ms` }} className="animate-fill absolute inset-x-5 bottom-0 z-10 h-[2px] origin-left rounded-full bg-ink max-lg:hidden" />}
              </button>
            </li>
          ))}
        </ul>
        <div className="grid min-h-[26rem] grid-cols-1 place-items-center overflow-hidden rounded-[1.9rem] bg-well p-4 lg:p-9">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={at} initial={{ opacity: 0, y: 34, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -22, transition: { duration: 0.2 } }} transition={{ duration: 0.5, ease }} className="grid w-full grid-cols-1 place-items-center">
              <Picture />
              <p className="mt-6 max-w-[20rem] text-center text-[1rem] leading-6 text-mute lg:hidden">{text}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
