import { lead, title, wrap } from './parts.jsx'

const steps = [
  ['Connect your Gmail', 'You log in at Google and allow reading only. ARCMAIL never sees your password.'],
  ['The agent reads', 'It goes through your last 30 emails, sorts them and finds what you have to do.'],
  ['You decide', 'Open your list, check the prepared replies and approve what may go out.'],
]

export default function Steps() {
  return (
    <section id="how" className={`${wrap} scroll-mt-20 pt-28 lg:pt-[9.5rem]`}>
      <h2 className={title}>From full inbox<br />to short list</h2>
      <p className={`mt-6 ${lead}`}>Three steps, nothing to install</p>
      <ol className="mt-12 grid gap-10 lg:mt-[4.6rem] lg:grid-cols-3">
        {steps.map(([name, text], i) => (
          <li key={name}>
            <div className="flex items-center gap-7"><span className="text-[4.4rem] leading-[0.8] font-medium tracking-[-0.04em]">{i + 1}</span>{i < 2 && <span aria-hidden="true" className="mr-8 h-px flex-1 bg-linear-to-r from-[#b9b9b6] to-transparent max-lg:hidden" />}</div>
            <h3 className="mt-7 text-[1.7rem] leading-[1.85rem] font-medium tracking-[-0.03em]">{name}</h3>
            <p className="mt-2.5 max-w-[22rem] text-[1.08rem] leading-[1.75rem] text-mute">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
