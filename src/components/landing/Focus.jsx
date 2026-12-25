import { useState } from 'react'
import { contract } from '../../data/demo.js'
import Chat from './Chat.jsx'
import { wrap } from './parts.jsx'

const points = [
  ['First', 'Emails that need an answer are at the top when you open ARCMAIL'],
  ['Then', 'Every email becomes one clear thing to do'],
  ['Last', 'Newsletters and offers wait quietly at the bottom'],
]

export default function Focus() {
  const [said, setSaid] = useState([])
  return (
    <section className={`${wrap} grid gap-10 pt-24 max-lg:grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,30.4rem)_minmax(0,42.4rem)] lg:justify-between lg:pt-[9rem]`}>
      <div className="lg:pt-6">
        <h2 className="tracking-[-0.03em]">
          <span className="block text-[3.6rem] leading-none font-medium text-[#85888d] lg:text-[5.35rem]">Focus</span>
          <span className="mt-2 block text-[1.9rem] leading-tight text-soft lg:text-[2.6rem]">on what matters most</span>
        </h2>
        <p className="mt-5 text-[1.15rem] leading-[1.85rem] text-soft lg:text-[1.27rem]">ARCMAIL splits your inbox into what needs you now, what can wait, and what you can ignore. Important emails do not get buried.</p>
        <dl className="mt-8 border-t border-edge text-[1.08rem] leading-[1.65rem]">
          {points.map(([order, text]) => (
            <div key={order} className="flex gap-6 border-b border-edge py-4">
              <dt className="w-[3.2rem] shrink-0 font-semibold">{order}</dt>
              <dd className="text-soft">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="rounded-[1.9rem] bg-well p-3 lg:p-[1.45rem]">
        <div className="flex min-h-[32rem] flex-col rounded-[1.2rem] bg-paper shadow-sheet lg:h-[39.75rem]">
          <div className="flex h-[3.7rem] shrink-0 items-center justify-between gap-3 border-b border-line px-5 text-[1rem] font-medium max-sm:px-4 max-sm:text-[0.95rem] max-sm:leading-[1.3rem]"><span>Send the signed contract</span><span className="shrink-0 text-mute">Due Friday</span></div>
          <Chat {...contract} said={said} setSaid={setSaid} />
        </div>
      </div>
    </section>
  )
}
