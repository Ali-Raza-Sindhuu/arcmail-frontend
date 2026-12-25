import { useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'
import { Link } from 'react-router-dom'
import { inGroup } from '../../lib/categories.js'
import { count, sum } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import CategoryIcon from '../app/CategoryIcon.jsx'
import { GroupChip } from '../app/parts.jsx'
import { ease } from '../motion.jsx'
import Avatar from '../app/Avatar.jsx'

const ROW = 36
const MOST = 8

/* "Every email finds its place" from the home page, with the user's own emails. The wider a stream, the more emails it carries. */
export default function SortFlow({ emails }) {
  const { shelf } = useApp()
  const box = useRef(null)
  const seen = useInView(box, { once: true, amount: 0.3 })
  const [over, setOver] = useState(null)
  const rows = shelf.mains.map((group) => ({ group, n: emails.filter(inGroup(group)).length })).filter((r) => r.n).sort((a, b) => b.n - a.n)
  const shown = rows.slice(0, MOST)
  const total = sum(shown.map((r) => r.n))
  const height = shown.length * ROW
  const trunk = Math.min(height - 16, 150)
  const newest = emails[0]
  let top = (height - trunk) / 2

  return (
    <div ref={box} className="sm:grid sm:grid-cols-[minmax(0,15.5rem)_minmax(0,1fr)] sm:items-center">
      <div className="max-sm:mb-5 sm:pr-6">
        <p className="flex items-baseline gap-2.5 sm:mb-5 sm:block"><span className="text-[24px] leading-7 font-normal tracking-[-0.03em]">{emails.length}</span><span className="text-[14px] text-mute sm:sm:block">emails read.<span className="max-sm:hidden"> The newest:</span></span></p>
        <Link to={`/inbox?email=${newest.id}`} className="relative block max-sm:hidden">
          <span className="absolute inset-x-5 -bottom-3 h-10 rounded-[1.1rem] border border-line bg-paper opacity-50" />
          <span className="absolute inset-x-2.5 -bottom-1.5 h-10 rounded-[1.1rem] border border-line bg-paper opacity-80" />
          <span className="relative flex flex-col gap-3 rounded-[1.1rem] border border-line bg-paper p-3.5 shadow-float">
            <span className="flex gap-2.5 text-[13px] leading-[18px]"><Avatar name={newest.sender} className="size-8 rounded-[9px] text-[13px]" /><span className="min-w-0"><span className="block truncate font-medium">{newest.sender}</span><span className="block truncate text-mute">{newest.subject}</span></span></span>
            <GroupChip group={newest.group} short className="self-start" />
          </span>
        </Link>
      </div>
      <div className="grid grid-cols-[6px_minmax(0,1fr)_minmax(0,12.5rem)] sm:grid-cols-[6px_minmax(0,1fr)_12.5rem]">
        <span aria-hidden="true" className="self-center rounded-l-full bg-[#8a8a8a]" style={{ height: trunk + 6 }} />
        <motion.svg aria-hidden="true" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" height={height} className="w-full" initial={{ clipPath: 'inset(0 100% 0 0)' }} animate={seen ? { clipPath: 'inset(0 0% 0 0)' } : {}} transition={{ duration: 1.1, ease }}>
          {shown.map(({ group, n }, i) => {
            const wide = Math.max(2, (n / total) * trunk - 2)
            const from = top
            top += wide + 2
            const to = (i + 0.5) * ROW - Math.min(wide, 28) / 2
            return <path key={group.id} d={`M0 ${from}C50 ${from} 50 ${to} 100 ${to}V${to + Math.min(wide, 28)}C50 ${to + Math.min(wide, 28)} 50 ${from + wide} 0 ${from + wide}Z`} fill={group.look.bar} opacity={over === null ? 0.32 : over === group.id ? 0.8 : 0.12} className="transition-opacity duration-300" />
          })}
        </motion.svg>
        <ul>
          {shown.map(({ group, n }) => (
            <li key={group.id} className="flex h-[36px] items-center">
              <Link to={`/inbox?category=${group.id}`} aria-label={`${group.name}: ${count(n, 'email')}, ${Math.round((n / emails.length) * 100)}%`} title={`${Math.round((n / emails.length) * 100)}% of your emails`} onMouseEnter={() => setOver(group.id)} onMouseLeave={() => setOver(null)} onFocus={() => setOver(group.id)} onBlur={() => setOver(null)} className="flex h-[30px] w-full min-w-0 items-center gap-2 rounded-full border border-line bg-paper pr-3 pl-1 text-[13px] font-medium transition-colors hover:border-ink">
                <span className={`grid size-6 shrink-0 place-items-center rounded-full ${group.look.chip}`}><CategoryIcon name={group.icon} className="size-3.5" /></span><span className="truncate">{group.name}</span><span className="ml-auto text-mute tabular-nums">{n}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {rows.length > MOST && <p className="col-span-full mt-3 text-right text-[13px] text-mute">And {count(rows.length - MOST, 'smaller category', 'smaller categories')}.</p>}
    </div>
  )
}
