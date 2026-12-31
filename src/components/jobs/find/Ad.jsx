import { useEffect, useMemo, useRef, useState } from 'react'
import { cutAt, findQuote } from '../../../lib/finds.js'
import { Icon, icons } from '../../ui.jsx'

const order = ['must', 'nice', 'do', 'offer', 'other', 'steps', 'about', 'fine']
// These are long and seldom new, so they open on a click.
const folded = ['steps', 'about', 'fine']
const names = { must: 'What they ask for', nice: 'A plus', do: 'What you would do', offer: 'What you get', steps: 'How they choose', about: 'About the company', fine: 'The small print', other: 'More about it' }
const Mark = ({ children }) => <mark className="rounded-[4px] bg-ink/[0.1] px-[3px] text-inherit">{children}</mark>

/* One line of the ad. The user's own skills are marked in it, and so is the sentence they came here to see. */
function Line({ text, skills, quote }) {
  const at = quote ? text.indexOf(quote) : -1
  if (at >= 0) return <>{text.slice(0, at)}<mark data-quote="" className="bg-transparent bg-[linear-gradient(transparent_8%,#cfcfcf_8%,#cfcfcf_92%,transparent_92%)] box-decoration-clone text-ink">{quote}</mark>{text.slice(at + quote.length)}</>
  return cutAt(text, skills).map(([part, mine], i) => (mine ? <Mark key={i}>{part}</Mark> : part))
}

function Part({ section, skills, quote, open, onToggle }) {
  const asks = section.kind === 'must' || section.kind === 'nice'
  const has = (text) => skills.length > 0 && cutAt(text, skills).some(([, mine]) => mine)
  const mine = asks ? section.lines.filter(([, text]) => has(text)).length : 0
  const title = section.title ?? names[section.kind]
  const heading = <span className="min-w-0 text-[16px] leading-6 tracking-[-0.02em]">{title}</span>
  return (
    <section className="border-t border-line py-4 first:border-t-0">
      {folded.includes(section.kind)
        ? <h3><button type="button" aria-expanded={open} onClick={onToggle} className="flex w-full items-center justify-between gap-4 text-left text-soft transition-colors hover:text-ink">{heading}<Icon path={icons.down} className={`size-4 shrink-0 text-mute transition-transform ${open ? 'rotate-180' : ''}`} /></button></h3>
        : <h3 className="flex items-baseline justify-between gap-4">{heading}{mine > 0 && <span className="shrink-0 text-[13px] text-mute">{mine} of {section.lines.length} name your skills</span>}</h3>}
      {open && (
        <ul className="mt-2.5 space-y-2 text-[14px] leading-[22px] text-soft">
          {section.lines.map(([kind, text], i) => (kind === 'li' ? (
            <li key={i} className="flex gap-3">
              <span aria-hidden="true" className="grid h-[22px] w-4 shrink-0 place-items-center">{asks && has(text) ? <span className="grid size-4 place-items-center rounded-full bg-ink text-white"><Icon path={icons.check} className="size-2.5 [stroke-width:3.4]" /></span> : <span className="size-1 rounded-full bg-[#8a8a8a]" />}</span>
              <span className="min-w-0 break-words text-pretty">{asks && has(text) && <span className="sr-only">You have a part of this: </span>}<Line text={text} skills={asks ? skills : []} quote={quote} /></span>
            </li>
          ) : <li key={i} className="break-words text-pretty"><Line text={text} skills={asks ? skills : []} quote={quote} /></li>))}
        </ul>
      )}
    </section>
  )
}

/* The whole ad in its own words, what they ask for first. `jump` is { quote } and brings the reader to that sentence. */
export default function Ad({ sections, skills, jump }) {
  const box = useRef(null)
  const sorted = useMemo(() => sections.map((s, i) => [s, i]).filter(([s]) => s.lines.length).sort(([a, i], [b, j]) => order.indexOf(a.kind) - order.indexOf(b.kind) || i - j), [sections])
  const only = sorted.length === 1
  const [open, setOpen] = useState({})
  const quote = jump?.quote
  useEffect(() => {
    if (!jump) return
    const at = findQuote(sections, jump.quote)
    if (at) setOpen((now) => ({ ...now, [at[0]]: true }))
    const timer = setTimeout(() => box.current?.querySelector('[data-quote]')?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }), 60)
    return () => clearTimeout(timer)
  }, [jump, sections])
  return (
    <div ref={box} className="border-b border-line">
      {sorted.map(([section, i]) => <Part key={i} section={section} skills={skills} quote={quote} open={open[i] ?? (only || !folded.includes(section.kind))} onToggle={() => setOpen((now) => ({ ...now, [i]: !(now[i] ?? only) }))} />)}
    </div>
  )
}
