import { createContext, useContext } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Icon, icons } from '../ui.jsx'

/* What stands in the panel at the side knows it: { back, close }. `back` is null if there is nothing before it. */
export const InSide = createContext(null)
const address = /^\/(inbox|jobs)\?(?:email|job)=(\d+)$/

/* A link to an email or a job. It opens beside the page the user is on, so nobody loses their place.
   On the page of all emails, or of all jobs, it opens there. Other addresses stay normal links. */
export function Open({ to, children, ...rest }) {
  const { pathname, search } = useLocation()
  const side = useContext(InSide)
  const [, page, id] = address.exec(to) ?? []
  if (!page || pathname === `/${page}`) return <Link to={to} {...rest}>{children}</Link>
  const params = new URLSearchParams(search)
  const from = side && params.get('peek')
  params.set('peek', `${page[0] === 'i' ? 'e' : 'j'}${id}`)
  return <Link to={{ pathname, search: `?${params}` }} state={{ from }} {...rest}>{children}</Link>
}

/* The first and the last button of the row above an email or a job. In a list with details, "Back" is only for phones. */
export function Back({ onBack }) {
  const side = useContext(InSide)
  if (side && !side.back) return null
  return <button type="button" onClick={side ? side.back : onBack} className={`flex h-10 items-center gap-1 rounded-[10px] pr-3 text-[14px] font-medium ${side ? '' : 'lg:hidden'}`}><Icon path={icons.back} />Back</button>
}
export function Close() {
  const side = useContext(InSide)
  return side && <button type="button" onClick={side.close} aria-label="Close" title="Close (Esc)" className="grid size-9 shrink-0 place-items-center rounded-[10px] text-soft transition-colors hover:bg-page hover:text-ink"><Icon path={icons.close} /></button>
}
