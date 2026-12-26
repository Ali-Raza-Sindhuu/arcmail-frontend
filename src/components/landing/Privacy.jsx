import { Link } from 'react-router-dom'
import { lead, title, wrap } from './parts.jsx'

const facts = [
  ['Read only', 'ARCMAIL starts with reading and nothing else. Sending is a second permission, and then every email waits for your click.'],
  ['Locked access', 'The key to your Gmail is encrypted before it is saved, and you can end it at any time.'],
  ['Yours to remove', 'Disconnect Gmail, and your emails and jobs are deleted from ARCMAIL right away.'],
]
/* What the agent really writes, shown where the reference has customer quotes. */
const notes = [
  [['2 emails need you first. 21 can wait, including 11 newsletters and offers.', 'Your report', 'Every time the agent has finished', true],
    ['Send Nadia your slides tonight, so she can prepare the demo.', 'Nadia Rahman', 'Client demo moved to tomorrow'],
    ['Pay 240 euros for your credit card. If you pay later, the bank adds a fee.', 'City Bank', 'Your card statement is ready']],
  [['Northwind wants to meet you. Choose a time for a 45-minute video interview. The link to the free times is in the email.', 'Lena Fischer', 'Interview invitation'],
    ['Someone signed in from a new device. If it was not you, change your password now.', 'Account security', 'New sign-in'],
    ['Pixelmint offers you the job. Tell them your decision within seven days.', 'Mira Sommer', 'Good news from Pixelmint', true]],
  [['Hand in your lab report on the course page. The professor does not accept late reports.', 'Prof. Weber', 'Last week for the report'],
    ['The library closes early this week. There is nothing you have to do.', 'University library', 'Holiday opening hours'],
    ['Harbor Analytics liked your profile. Finish a short coding task. It takes about two hours.', 'Harbor Analytics', 'Next step: a short coding task']],
]

export function Privacy() {
  return (
    <section className={`${wrap} pt-28 lg:pt-[9.5rem]`}>
      <h2 className={title}>Your emails<br />stay your emails</h2>
      <p className={`mt-6 max-w-[46rem] ${lead}`}>To sort an email, ARCMAIL sends its sender, subject and a short preview to OpenAI, or to Groq if OpenAI does not answer. These AI services also get the text of job emails, of emails that need an answer, and of your CV if you pick one. <Link to="/privacy" className="text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">Read the Privacy Policy</Link></p>
      <ul className="mt-12 grid border-t border-edge lg:mt-[4.2rem] lg:grid-cols-3">
        {facts.map(([name, text], i) => (
          <li key={name} className={`py-7 max-lg:border-b max-lg:border-edge lg:pr-6 lg:pb-3 ${i ? 'lg:border-l lg:border-edge lg:pl-[1.9rem]' : ''}`}>
            <h3 className="text-[1.6rem] leading-8 font-medium tracking-[-0.03em]">{name}</h3>
            <p className="mt-1.5 max-w-[23rem] text-[1.06rem] leading-[1.7rem] text-mute">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Notes() {
  return (
    <section className={`${wrap} pt-28 lg:pt-[9.5rem]`}>
      <h2 className={title}>This is how<br />it talks to you</h2>
      <p className={`mt-6 max-w-[42rem] ${lead}`}>Short sentences instead of long emails. These are examples with invented emails.</p>
      <div className="mt-12 grid items-start gap-[1.35rem] lg:mt-[4.2rem] lg:grid-cols-3">
        {notes.map((column, i) => (
          <ul key={i} className="space-y-[1.35rem]">
            {column.map(([text, from, about, dark]) => (
              <li key={text} className={`rounded-[1.6rem] p-[1.65rem] ${dark ? 'bg-ink text-white' : 'bg-paper'}`}>
                <p className={dark ? 'text-[1.7rem] leading-[2.27rem] tracking-[-0.02em]' : 'text-[1.1rem] leading-[1.72rem] text-soft'}>{text}</p>
                <p className="mt-5 text-[1.02rem] leading-6"><span className="font-semibold">{from}</span><br /><span className={dark ? 'text-[#b9bbbd]' : 'text-mute'}>{about}</span></p>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  )
}
