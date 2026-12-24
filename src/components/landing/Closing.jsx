import { Link } from 'react-router-dom'
import { Icon, icons } from '../ui.jsx'
import Tiles from './Tiles.jsx'
import { Pill, title, wrap } from './parts.jsx'

const questions = [
  ['Does ARCMAIL send emails for me?', 'No. It writes a draft. You check it, copy it and send it yourself.'],
  ['Can it change or delete my emails?', 'No. Google gives it reading access only.'],
  ['Which emails does it read?', 'The last 30 conversations in your inbox. If you start the job tracker, it also looks for job emails from the last six months.'],
  ['Which AI does it use?', 'Open models from OpenAI, called gpt-oss. They run at Groq, an AI service.'],
  ['What does the AI get to see?', 'The sender, the subject and a short preview of each email. For job emails it gets the text, because the details of the job are inside. ARCMAIL does not save that text.'],
  ['What happens when a new email arrives?', 'Press "Check for new emails", or turn on automatic checks. ARCMAIL then looks every 5 minutes while it is open.'],
  ['Can the agent be wrong?', 'Yes, sometimes. You can move an email to another group, change the stage of a job, and edit every draft.'],
  ['Does it work with Outlook?', 'Not yet. It works with Gmail.'],
  ['How do I delete my data?', 'Press "Disconnect Gmail" on the dashboard. Your emails and jobs are deleted from ARCMAIL, and the access to Gmail ends.'],
]

export function Questions() {
  return (
    <section id="questions" className={`${wrap} grid scroll-mt-20 gap-10 pt-28 lg:grid-cols-[minmax(0,27rem)_minmax(0,46.2rem)] lg:justify-between lg:pt-[9.5rem]`}>
      <div><h2 className={title}>Good<br />questions,<br />short answers</h2></div>
      <div className="border-t border-edge">
        {questions.map(([q, a]) => (
          <details key={q} name="questions" className="group border-b border-edge">
            <summary className="flex list-none items-center justify-between gap-4 py-[1.3rem] text-[1.2rem] leading-7 font-semibold tracking-[-0.015em] [&::-webkit-details-marker]:hidden">
              {q}<span className="grid size-[1.9rem] shrink-0 place-items-center rounded-full bg-paper transition-transform duration-300 group-open:rotate-45"><Icon path={icons.plus} className="size-[1.2rem]" /></span>
            </summary>
            <p className="max-w-[39rem] pb-6 text-[1.1rem] leading-[1.75rem] text-mute">{a}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export function Closing() {
  return (
    <div className="relative overflow-hidden pt-32 lg:pt-[10.5rem]">
      <Tiles rows={4} className="bottom-0" blobs={[['orange', 410, 170, 230, 75], ['pink', 900, 230, 200, 70], ['purple', 1160, 100, 190, 80]]} />
      <section className="relative px-5 text-center">
        <h2 className="text-[3.6rem] leading-none font-medium tracking-[-0.055em] lg:text-[7.35rem]">Read less mail</h2>
        <p className="mx-auto mt-7 max-w-[24rem] text-[1.15rem] leading-[1.95rem] text-mute lg:text-[1.25rem]">Let ARCMAIL go through your inbox, so you can do the work</p>
        <Pill to="/signup" className="mt-9">Get started for free</Pill>
      </section>
      <footer className={`relative ${wrap} flex flex-wrap items-center justify-between gap-x-10 gap-y-3 pt-40 pb-14 text-[1rem] font-medium lg:pt-[10rem]`}>
        <p>© 2026 ARCMAIL</p>
        <ul className="flex flex-wrap gap-6">
          {[['How it works', '#how'], ['Features', '#features'], ['Questions', '#questions']].map(([name, to]) => <li key={to}><a href={to} className="underline decoration-ink/40 underline-offset-4 hover:decoration-ink">{name}</a></li>)}
          <li><Link to="/signin" className="underline decoration-ink/40 underline-offset-4 hover:decoration-ink">Log in</Link></li>
        </ul>
      </footer>
    </div>
  )
}
