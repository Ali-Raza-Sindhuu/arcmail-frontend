import { categories } from '../../data/categories.js'
import { Icon, icons } from '../ui.jsx'
import { Thread, wrap } from './parts.jsx'

const points = ['Emails that need an answer are at the top when you open ARCMAIL', 'Every email becomes one clear thing to do', 'Newsletters and offers wait quietly at the bottom']

/* Where the reference shows customer logos, ARCMAIL shows what it sorts. */
export function Kinds() {
  const row = [...categories, ...categories]
  return (
    <section aria-label="Kinds of email" className="overflow-hidden">
      <p className="text-center text-[1rem] text-mute">ARCMAIL knows what each email is about</p>
      <div className="mt-5 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <ul className="flex w-max animate-marquee motion-reduce:animate-none">
          {[...row, ...row].map((c, i) => (
            <li key={i} aria-hidden={i >= categories.length} className="flex items-center gap-3 px-8 text-[1.6rem] font-semibold tracking-[-0.03em] text-[#85888d]"><Icon path={c.icon} className="size-7" />{c.name}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Focus() {
  return (
    <section className={`${wrap} grid gap-10 pt-24 lg:grid-cols-[minmax(0,30.4rem)_minmax(0,42.4rem)] lg:justify-between lg:pt-[9rem]`}>
      <div className="lg:pt-6">
        <h2 className="tracking-[-0.03em]">
          <span className="block text-[3.6rem] leading-none font-medium text-[#85888d] lg:text-[5.35rem]">Focus</span>
          <span className="mt-2 block text-[1.9rem] leading-tight text-soft lg:text-[2.6rem]">on what matters most</span>
        </h2>
        <p className="mt-5 text-[1.15rem] leading-[1.85rem] text-soft lg:text-[1.27rem]">ARCMAIL splits your inbox into what needs you now, what can wait, and what you can ignore. Important emails do not get buried.</p>
        <ul className="mt-7 space-y-4 text-[1.08rem] leading-[1.65rem] text-soft">
          {points.map((p) => <li key={p} className="flex gap-3"><span className="mt-1 grid size-5 shrink-0 place-items-center rounded-[0.4rem] bg-green text-white"><Icon path={icons.check} className="size-3.5" /></span>{p}</li>)}
        </ul>
      </div>
      <div className="rounded-[1.9rem] bg-well p-3 lg:p-[1.45rem]">
        <div className="flex min-h-[32rem] flex-col rounded-[1.2rem] bg-paper shadow-sheet lg:h-[39.75rem]">
          <div className="flex h-[3.7rem] shrink-0 items-center justify-between border-b border-line px-5 text-[1rem] font-medium"><span>Send the signed contract</span><span className="text-mute">Due Friday</span></div>
          <Thread
            subject="Finalizing the contract" tag="Urgent" tone="red" from="Henrik Dahl" when="Wednesday at 18:26" className="gap-6 lg:!px-3 [&>h3]:px-2"
            text={'Thanks for sending this over. I read the document and everything looks good.\n\nCan you send me the signed copy by Friday?'}
            to="Henrik Dahl" draft="Hi Henrik, thank you for checking it. I will send you the signed copy by Friday. Best, Alex"
          />
        </div>
      </div>
    </section>
  )
}
