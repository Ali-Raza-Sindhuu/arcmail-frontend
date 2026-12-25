import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ease } from '../motion.jsx'
import { Icon, icons } from '../ui.jsx'
import { title, wrap } from './parts.jsx'

const questions = [
  ['Does ARCMAIL send emails for me?', 'Only the ones you approve. It writes a reply, and you check it. Then you copy it, or you allow ARCMAIL to send it from your Gmail.', icons.send, 'bg-[#fde3cd] text-[#8a3f05]'],
  ['Can it change or delete my emails?', 'No. It has no permission from Google to change or delete anything.', icons.lock, 'bg-[#dfe7fb] text-[#2b4ba3]'],
  ['Which emails does it read?', 'The last 30 conversations in your inbox. If you start the job tracker, it also looks for job emails from the last six months.', icons.mail, 'bg-[#fbdbe8] text-[#94205a]'],
  ['What does the AI get to see?', 'The sender, the subject and a short preview of each email. For job emails and emails that need an answer it gets the text, because the details are inside. ARCMAIL does not save that text.', icons.spark, 'bg-violet-tint text-violet'],
  ['How do I delete my data?', 'Press "Disconnect Gmail" on the dashboard. Your emails and jobs are deleted from ARCMAIL, and the access to Gmail ends.', icons.bin, 'bg-amber-tint text-amber'],
]

/* The visitor asks and ARCMAIL answers, like in a chat. After "FAQ Chat Accordion" on 21st.dev. */
export default function Questions() {
  const [open, setOpen] = useState(0)
  const id = useId()
  return (
    <section id="questions" className={`${wrap} grid scroll-mt-20 gap-10 pt-28 lg:grid-cols-[minmax(0,27rem)_minmax(0,46.2rem)] lg:justify-between lg:pt-[9.5rem]`}>
      <h2 className={title}>Good<br />questions,<br />short answers</h2>
      <div className="rounded-[1.9rem] bg-paper p-6 lg:min-h-[32.8rem] lg:p-[2.6rem]">
        <p className="text-[0.95rem] text-mute">Today, 9:41</p>
        <ul className="mt-5 space-y-3">
          {questions.map(([question, answer, icon, tone], i) => (
            <motion.li key={question} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 0.5, delay: i * 0.07, ease }}>
              <h3>
                <button type="button" aria-expanded={open === i} aria-controls={`${id}${i}`} onClick={() => setOpen(open === i ? null : i)} className="group flex items-center gap-4 text-left text-[1.05rem] leading-[1.5rem] font-medium tracking-[-0.01em] lg:text-[1.2rem] lg:leading-[1.7rem]">
                  <span className={`relative rounded-[1.15rem] rounded-bl-[0.35rem] px-4 py-2.5 transition-colors duration-300 lg:px-5 ${open === i ? 'bg-[#dcdcd9]' : 'bg-page group-hover:bg-well'}`}>
                    {question}
                    <span aria-hidden="true" className={`absolute -top-2.5 grid size-7 place-items-center rounded-[0.6rem] shadow-float transition-transform duration-300 group-hover:scale-110 group-hover:rotate-0 ${i % 2 ? '-left-2.5 -rotate-12' : '-right-2.5 rotate-12'} ${tone}`}><Icon path={icon} /></span>
                  </span>
                  <span aria-hidden="true" className="relative size-[16px] shrink-0 text-soft">
                    <span className="absolute top-[7px] h-[2px] w-full rounded-full bg-current" />
                    <span className={`absolute left-[7px] h-full w-[2px] rounded-full bg-current transition-transform duration-300 ${open === i ? 'scale-y-0' : ''}`} />
                  </span>
                </button>
              </h3>
              <div id={`${id}${i}`}>
                <AnimatePresence initial={false}>
                  {open === i && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.4, ease }}>
                      <motion.p
                        initial={{ opacity: 0, y: -10, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.12 } }}
                        transition={{ type: 'spring', stiffness: 380, damping: 26, delay: 0.08 }}
                        className="mt-1.5 ml-8 w-fit max-w-[33rem] origin-top-left rounded-[1.15rem] rounded-br-[0.35rem] bg-ink px-4 py-3 text-[1rem] leading-[1.55rem] text-white lg:ml-16 lg:px-5 lg:text-[1.1rem] lg:leading-[1.7rem]"
                      >
                        {answer}
                      </motion.p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
