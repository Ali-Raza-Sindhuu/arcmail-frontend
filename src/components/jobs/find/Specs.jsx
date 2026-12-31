import { useState } from 'react'
import { ageOf, boardNames, exactly, levelNames } from '../../../lib/finds.js'
import { dayOf, timeOf, when } from '../../../lib/inbox.js'
import { nameOfType } from '../../../lib/jobs.js'

const DAY = 864e5
function Places({ places }) {
  const [all, setAll] = useState(false)
  if (places.length <= 4 || all) return places.join('; ')
  return <>{places.slice(0, 3).join('; ')} <button type="button" onClick={() => setAll(true)} className="whitespace-nowrap underline decoration-edge underline-offset-4 hover:decoration-ink">and {places.length - 3} more</button></>
}
const Spec = ({ name, note, children }) => (
  <div className="flex gap-4 border-b border-line py-2.5 text-[14px] leading-5">
    <dt className="w-24 shrink-0 text-mute">{name}</dt>
    <dd className="min-w-0 flex-1 break-words tabular-nums">{children}{note && <span className="block text-[13px] leading-[19px] text-mute">{note}</span>}</dd>
  </div>
)

/* The four things people look for first, large enough to compare two jobs at a glance. What the ad leaves out stays visible as a gap. */
export function KeyFacts({ post }) {
  const published = post.published_at && new Date(post.published_at)
  const age = published && ageOf(published)
  const cells = [
    ['Pay', post.salary, 'Pay'],
    ['Experience', post.years, levelNames[post.level] ?? 'Experience'],
    ['Work', nameOfType[post.work_type], nameOfType[post.job_type] ?? 'Contract not named'],
    ['Published', published && published.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), published && `${timeOf(published)}, ${age === 'today' ? 'today' : `${age} ago`}`],
  ]
  return (
    <dl className="mt-5 grid grid-cols-2 gap-y-4 border-y border-line py-4 @xl:grid-cols-4">
      {cells.map(([name, value, note], i) => (
        <div key={name} className={`flex min-w-0 flex-col pr-2 ${i ? '@xl:border-l @xl:border-line @xl:pl-4' : ''} ${i % 2 ? '@max-xl:border-l @max-xl:border-line @max-xl:pl-4' : ''}`}>
          <dt className="sr-only">{name}</dt>
          <dd className={`text-[17px] leading-6 tracking-[-0.025em] text-balance break-words tabular-nums ${value ? '' : 'text-[#8a8a8a]'}`}>{value ?? 'Not named'}</dd>
          <dd className="mt-0.5 text-[13px] leading-[18px] text-mute tabular-nums">{note ?? name}</dd>
        </div>
      ))}
    </dl>
  )
}

/* The other facts of the ad, with exact dates. */
export default function Specs({ post }) {
  const published = post.published_at && new Date(post.published_at)
  const updated = post.updated_at && new Date(post.updated_at)
  return (
    <dl aria-label="Facts" className="mt-6 grid gap-x-8 border-t border-line @xl:grid-cols-2">
      {post.places.length > 0 && <Spec name={post.places.length > 1 ? 'Places' : 'Place'} note={post.twins > 0 && `The same ad stands there ${post.twins + 1} times, once for each town`}><Places places={post.places} /></Spec>}
      {post.team && <Spec name="Team">{post.team}</Spec>}
      {published && Date.now() - published > 365 * DAY && <Spec name="Open for" note="Maybe they always look for people">{ageOf(published)}</Spec>}
      {updated && (!published || updated - published > DAY) && <Spec name="Changed" note={ageOf(updated) === 'today' ? 'Today' : `${ageOf(updated)} ago`}><time dateTime={post.updated_at}>{exactly(post.updated_at)}</time></Spec>}
      <Spec name="Last day">{post.closes_at ? <time dateTime={post.closes_at}>{exactly(post.closes_at)}</time> : <span className="text-[#757575]">Not named</span>}</Spec>
      <Spec name="Board" note={post.gone_at ? `Taken down, last seen ${dayOf(new Date(post.seen_at))}` : `Still open ${when(post.seen_at)}`}><a href={post.url} target="_blank" rel="noopener noreferrer" className="underline decoration-edge underline-offset-4 hover:decoration-ink">{boardNames[post.way]}</a></Spec>
    </dl>
  )
}
