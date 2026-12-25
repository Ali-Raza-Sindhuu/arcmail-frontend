import { Link } from 'react-router-dom'
import { decisionOf, decisions } from '../../lib/activity.js'
import { useApp } from '../../lib/store.jsx'
import { Rolling, card, heading } from '../app/parts.jsx'

/* How every category was decided. The AI's own word is not used here: when asked, it says "sure" also about its mistakes. */
export default function Sureness({ className = '' }) {
  const { emails } = useApp()
  const read = emails.filter((e) => e.read)
  const rows = decisions.map((d) => ({ ...d, n: read.filter((e) => decisionOf(e) === d.id).length })).filter((d) => d.n || ['agreed', 'near', 'apart'].includes(d.id))
  const agreed = rows.find((r) => r.id === 'agreed').n
  return (
    <section className={`flex flex-col bg-paper ${card} ${className}`}>
      <h2 className={heading}>{agreed ? `Two models agree on ${agreed} of ${read.length}` : 'How sure I am'}</h2>
      <p className="mt-2.5 max-w-[58ch] text-[14px] leading-[21px] text-pretty text-mute">Two models from different makers sort every email, and neither knows what the other one says. If they do not agree, a judge decides, and I tell you.</p>
      <div aria-hidden="true" className="mt-4 flex h-2 gap-0.5">
        {rows.filter((d) => d.n).map((d) => <span key={d.id} className="transition-[flex-grow] duration-500 first:rounded-l-[4px] last:rounded-r-[4px]" style={{ flexGrow: d.n, flexBasis: 0, background: d.color }} />)}
      </div>
      <ul className="mt-4 flex-1">
        {rows.map((d) => (
          <li key={d.id}>
            <Link to={`/inbox?status=${d.id}`} className="group flex items-center gap-3 border-b border-line py-2 text-[14px] leading-6">
              <span aria-hidden="true" className="size-2.5 shrink-0 rounded-[3px]" style={{ background: d.color }} /><span className="min-w-0 flex-1 underline-offset-4 group-hover:underline">{d.name}</span><Rolling value={d.n} className="font-medium tabular-nums" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
