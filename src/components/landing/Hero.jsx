import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { GmailMark, Icon, icons } from '../ui.jsx'
import { ease } from '../motion.jsx'
import Demo from './Demo.jsx'
import Tiles from './Tiles.jsx'
import { wrap } from './parts.jsx'

const enter = (delay) => ({ initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.8, delay, ease } })

export default function Hero() {
  return (
    // Starts behind the menu: its height and the gap above it.
    <section className="relative -mt-16 pt-16 lg:-mt-15 lg:pt-15">
      <div aria-hidden="true" className="squares absolute inset-x-0 top-0 h-[62rem] [mask-image:linear-gradient(#000_70%,transparent)]" />
      <div className="relative px-5 pt-16 text-center lg:pt-[5.7rem]">
        <motion.ul {...enter(0)} className="flex flex-wrap justify-center gap-2.5 text-[0.9rem] font-semibold">
          {[['Read-only access', icons.lock, 'bg-green'], ['Free while in testing', icons.spark, 'bg-[#f4732a]']].map(([name, icon, color]) => (
            <li key={name} className="flex h-[2.1rem] items-center gap-2 rounded-full bg-paper pr-3.5 pl-1.5 shadow-[0_1px_3px_rgb(15_15_15/0.08)]">
              <span className={`grid size-[1.45rem] place-items-center rounded-full text-white ${color}`}><Icon path={icon} className="size-3.5" /></span>{name}
            </li>
          ))}
        </motion.ul>
        <motion.h1 {...enter(0.08)} className="mt-6 text-[3.4rem] leading-[0.98] font-medium tracking-[-0.055em] sm:text-[5rem] lg:mt-[2.1rem] lg:text-[7.35rem] lg:leading-[6.85rem]">
          The inbox that<br />tells you what to do
        </motion.h1>
        <motion.p {...enter(0.16)} className="mx-auto mt-6 max-w-[38rem] text-[1.125rem] leading-[1.6] text-mute lg:mt-[2.1rem] lg:text-[1.25rem] lg:leading-[1.88rem]">
          ARCMAIL reads your emails, puts the urgent ones first, and prepares the replies. You check them and decide.
        </motion.p>
        <motion.div {...enter(0.24)} className="mt-8 inline-flex flex-col items-center rounded-[2rem] bg-well p-0.5 sm:flex-row sm:rounded-full">
          <span className="flex h-12 items-center gap-2.5 px-6 text-[1.0625rem] text-soft"><GmailMark className="h-[1.05rem] w-[1.4rem]" />Works with your Gmail</span>
          <Link to="/signup" className="flex h-[3.4rem] items-center rounded-full bg-ink px-7 text-[1.0625rem] font-medium text-white shadow-float transition-colors hover:bg-[#2b2b2b] max-sm:w-full max-sm:justify-center">Get started for free</Link>
        </motion.div>
        <motion.p {...enter(0.3)} className="mt-4 text-[0.95rem] text-mute">Nothing is ever sent without your click.</motion.p>
      </div>

      <div className="relative mt-14 pb-24 lg:mt-[4.6rem] lg:pb-[6.3rem]">
        <Tiles rows={8} className="bottom-0 max-lg:opacity-60" blobs={[['orange', 175, 300, 210, 170], ['pink', 850, 400, 280, 85], ['purple', 1410, 215, 115, 150]]} />
        <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.35, ease }} className={`relative ${wrap}`}>
          <Demo />
        </motion.div>
      </div>
    </section>
  )
}
