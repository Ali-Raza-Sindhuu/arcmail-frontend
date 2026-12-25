import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ease } from '../motion.jsx'
import { Avatar, LogoTile } from '../ui.jsx'

/* In a summary, [word] is right and [word, right word] is the mistake. */
const rounds = [
  {
    from: 'Nadia Rahman', subject: 'Our review',
    email: 'Hi Ada, the review moves from Tuesday to Thursday at 3\u00a0PM. Please bring the March numbers.',
    summary: ['Your review with ', ['Nadia'], ' is on ', ['Tuesday', 'Thursday'], ' at ', ['3\u00a0PM'], '. Bring the ', ['March numbers'], '.'],
  },
  {
    from: 'City Bank', subject: 'Your card statement is ready',
    email: 'Your balance is 240 euros. Please pay at least 25 euros by 14 January, so that there is no fee.',
    summary: ['Pay ', ['City Bank'], ' at least ', ['240 euros', '25 euros'], ' by ', ['14 January'], ', or there is a ', ['fee'], '.'],
  },
  {
    from: 'Northwind', subject: 'Interview invitation',
    email: 'We would like to meet you. Please pick a time by Friday for a video call. It takes 45 minutes.',
    summary: [['Northwind'], ' wants to meet you. Pick a time by ', ['Friday'], ' for a ', ['45-minute'], ' ', ['phone call', 'video call'], '.'],
  },
]

/* A small game with the most important line of the terms: the AI can be wrong, so compare it with the email. */
export default function Mistake() {
  const [round, setRound] = useState(0)
  // The words that were pressed.
  const [tried, setTried] = useState([])
  const { from, subject, email, summary } = rounds[round]
  const right = summary.find((part) => part.length === 2 && Array.isArray(part))
  const found = tried.includes(right[0])
  const last = tried.at(-1)
  const start = () => { setRound((round + 1) % rounds.length); setTried([]) }
  return (
    <figure aria-label="Find the mistake" className="rounded-[1.9rem] bg-paper p-3 shadow-sheet lg:p-[1.1rem]">
      <figcaption className="flex items-center justify-between gap-3 px-2.5 pt-1 pb-3">
        <span className="text-[1.15rem] font-medium tracking-[-0.02em]">Find my mistake</span>
        <span className="text-[max(0.95rem,13px)] text-mute tabular-nums">{round + 1} of {rounds.length}</span>
      </figcaption>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={round} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.45, ease }}>
          <div className="flex gap-3.5 rounded-[1.3rem] border border-line p-4 lg:p-5">
            <Avatar name={from} className="size-10 rounded-[0.8rem] text-[1.05rem]" />
            <div className="min-w-0">
              <p className="text-[1.05rem] font-medium">{from}</p>
              <p className="text-[max(0.95rem,13px)] text-mute">{subject}</p>
              <p className="mt-2.5 text-[1.1rem] leading-[1.75rem] text-soft">{email}</p>
            </div>
          </div>
          <div className="mt-3 flex gap-3.5 rounded-[1.3rem] bg-page p-4 lg:p-5">
            <LogoTile className="size-10 rounded-[0.8rem]" />
            <p className="min-w-0 pt-0.5 text-[1.25rem] leading-[2.35rem] font-medium tracking-[-0.015em]">
              {summary.map((part, i) => {
                if (!Array.isArray(part)) return part
                const [word, truth] = part
                const pressed = tried.includes(word)
                const look = pressed ? (truth ? 'bg-red-tint text-red line-through' : 'bg-green-tint text-green') : found ? 'bg-paper' : 'bg-paper shadow-[0_1px_3px_rgb(15_15_15/0.14)] hover:bg-ink hover:text-white'
                return (
                  <span key={i}>
                    <button type="button" disabled={found || pressed} onClick={() => setTried([...tried, word])} className={`rounded-[0.6rem] px-2 leading-[1.9rem] whitespace-nowrap transition-colors duration-200 disabled:cursor-default ${look}`}>{word}</button>
                    {truth && pressed && <motion.span initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 22, delay: 0.12 }} className="ml-1.5 inline-block rounded-[0.6rem] bg-green-tint px-2 leading-[1.9rem] whitespace-nowrap text-green">{truth}</motion.span>}
                  </span>
                )
              })}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="mt-3 flex min-h-[3.4rem] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-2.5 pb-1">
        <p role="status" className="min-w-0 flex-1 text-[max(1.05rem,13px)] leading-[1.6rem] text-soft">
          {found ? 'You found it. This is why you should check the email before you act.' : last ? `"${last}" is right. Compare the others with the email.` : 'One detail in my summary is wrong. Press it.'}
        </p>
        {found && <motion.button type="button" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, ease }} onClick={start} className="h-10 shrink-0 rounded-full bg-ink px-5 text-[max(0.95rem,13px)] font-medium text-white transition-colors hover:bg-[#2b2b2b]">{round < rounds.length - 1 ? 'Next one' : 'Start again'}</motion.button>}
      </div>
    </figure>
  )
}
