import { reasons, verdicts } from '../../../lib/finds.js'
import { Icon, icons } from '../../ui.jsx'

export const signs = { yes: icons.check, ask: icons.ask, no: icons.close }
const spots = { place: 'Place', title: 'Title', text: 'Text' }
const wheres = { place: 'Place of the job', title: 'Title of the job', text: 'From the job description' }

/* The small mark for a list: a filled one is open to the user, an empty one has to be asked. */
export function Verdict({ verdict, className = 'size-5' }) {
  return <span title={verdicts[verdict].title} className={`grid shrink-0 place-items-center rounded-full ${verdict === 'yes' ? 'bg-ink text-white' : 'border-[1.5px] border-[#8a8a8a] text-soft'} ${className}`}><Icon path={signs[verdict]} className="size-3 [stroke-width:2.6]" /><span className="sr-only">{verdicts[verdict].title}. </span></span>
}

const toHour = (text) => { const [h, m] = text.split(':').map(Number); return h + m / 60 }
/* Their working day on the user's clock. A band that goes over midnight has two pieces. */
function Hours({ hours }) {
  const from = toHour(hours.start)
  const to = toHour(hours.end)
  const pieces = to > from ? [[from, to]] : [[from, 24], [0, to]].filter(([a, b]) => b > a)
  const zone = hours.zone.split('/').at(-1).replace(/_/g, ' ')
  return (
    <div className="mt-5 border-t border-ink/10 pt-4">
      <p className="flex flex-wrap items-baseline justify-between gap-x-4 text-[13px] leading-5"><span className="text-mute">Their 9 to 5 in {zone}, on your clock</span><span className="font-medium tabular-nums">{hours.start} to {hours.end}</span></p>
      <div role="img" aria-label={`From ${hours.start} to ${hours.end} in Pakistan`} className="relative mt-2.5 h-3 rounded-[4px] bg-ink/[0.08]">
        {pieces.map(([a, b]) => <span key={a} style={{ left: `${(a / 24) * 100}%`, width: `${((b - a) / 24) * 100}%` }} className="absolute inset-y-0 rounded-[4px] bg-ink" />)}
      </div>
      <div aria-hidden="true" className="relative mt-1.5 h-4 text-[11px] leading-4 text-mute tabular-nums">
        {[0, 6, 12, 18, 24].map((h) => <span key={h} style={{ left: `${(h / 24) * 100}%` }} className={`absolute ${h === 0 ? '' : h === 24 ? '-translate-x-full' : '-translate-x-1/2'}`}>{String(h).padStart(2, '0')}:00</span>)}
      </div>
      <p className="mt-1.5 text-[13px] leading-[19px] text-pretty text-mute">“{hours.quote}”</p>
    </div>
  )
}

/* The answer to the first question of everybody here: may I apply from Pakistan? It is never only said, the words of the ad stand below it. */
export default function Proof({ reach, onShow, canShow = () => true, children }) {
  const { verdict, why, proof, hours } = reach
  // What decided it comes first and large.
  const [main, ...others] = [...proof].sort((a, b) => (b.says === verdict) - (a.says === verdict) || (b.at === 'text') - (a.at === 'text'))
  // The place stands in the facts below. It is only repeated where it speaks against the rest.
  const rest = others.filter((p) => verdict !== 'yes' || p.at !== 'place')
  const long = main && main.quote.length > 150
  return (
    <section aria-label="Can you apply from Pakistan?" className="mt-5 rounded-[20px] bg-page p-5">
      <p className="flex items-center gap-2.5 text-[14px] leading-5 font-medium"><Verdict verdict={verdict} className="size-[22px]" />{verdicts[verdict].title}</p>
      {main && verdict === 'ask' && <p className="mt-0.5 pl-8 text-[13px] leading-[19px] text-mute">{reasons[why]}</p>}
      {main && (
        <figure className="mt-4">
          <blockquote className={`text-pretty tracking-[-0.02em] ${long ? 'text-[16px] leading-[25px]' : 'text-[20px] leading-[29px]'}`}><span key={main.quote} className="animate-marker bg-[linear-gradient(transparent_56%,#cfcfcf_56%,#cfcfcf_92%,transparent_92%)] bg-no-repeat">{main.quote}</span></blockquote>
          <figcaption className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] leading-5 text-mute">
            {wheres[main.at]}
            {onShow && canShow(main) && <button type="button" onClick={() => onShow(main)} className="font-medium text-ink underline decoration-edge underline-offset-4 transition-colors hover:decoration-ink">Show it there</button>}
          </figcaption>
        </figure>
      )}
      {rest.length > 0 && (
        <ul className="mt-3 space-y-1.5 border-t border-ink/10 pt-3">
          {rest.map((p) => (
            <li key={p.at + p.quote} className="flex gap-2.5 text-[13px] leading-[19px] text-soft">
              <span className="w-12 shrink-0 text-mute">{spots[p.at]}</span><span className="min-w-0"><span className="sr-only">{verdicts[p.says].title}: </span>{onShow && canShow(p) ? <button type="button" onClick={() => onShow(p)} className="text-left underline-offset-4 hover:underline">{p.quote}</button> : p.quote}</span>
            </li>
          ))}
        </ul>
      )}
      {!main && <p className="mt-2 text-[14px] leading-[21px] text-soft">{reasons[why]}</p>}
      {hours && <Hours hours={hours} />}
      {children}
    </section>
  )
}
