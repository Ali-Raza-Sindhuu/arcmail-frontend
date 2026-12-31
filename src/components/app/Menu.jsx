import { motion } from 'motion/react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { heatOf } from '../../lib/inbox.js'
import { working } from '../../lib/steps.js'
import { useApp } from '../../lib/store.jsx'
import { Icon, LogoTile, icons } from '../ui.jsx'
import Avatar from './Avatar.jsx'
import { mailHome } from '../mail/Head.jsx'
import { Progress } from './parts.jsx'

/* Four places, one for each reason to come here. `also` are pages that belong to one of them. */
const pages = [
  { to: '/dashboard', name: 'Home', icon: icons.home },
  { to: '/inbox', name: 'Mail', icon: icons.mail, also: ['/priority', '/replies'] },
  { to: '/tasks', name: 'Tasks', icon: icons.list },
  { to: '/jobs', name: 'Jobs', icon: icons.jobs },
]
const settings = { to: '/settings', name: 'Settings', icon: icons.sliders, also: ['/categories', '/rules', '/activity'] }
const spring = { type: 'spring', stiffness: 380, damping: 34 }
const addressOf = (page) => (page.to === '/inbox' ? mailHome() : page.to)
const isHere = (page, pathname) => pathname === page.to || Boolean(page.also?.includes(pathname))

/* What waits on a page: [number, what it counts, if it is urgent]. Only one of them is red, so it means something. */
function useBadges() {
  const { emails, tasks } = useApp()
  const now = emails.filter((e) => heatOf(e) === 'now').length
  return { '/inbox': now ? [now, 'urgent', true] : null, '/tasks': tasks.length ? [tasks.length, 'to do'] : null }
}

/* Opens the chat beside the page the user is on. */
function useAsk() {
  const { pathname, search } = useLocation()
  const params = new URLSearchParams(search)
  const open = params.get('peek') === 'ask'
  open ? params.delete('peek') : params.set('peek', 'ask')
  return { open, to: { pathname, search: `?${params}` } }
}

function SideMenu() {
  const { user, step, signOut } = useApp()
  const { pathname } = useLocation()
  const badges = useBadges()
  const ask = useAsk()
  return (
    <aside className="hidden h-svh p-3 pr-0 lg:block">
      <div className="flex h-full flex-col rounded-[1.6rem] bg-paper p-3 shadow-float">
        <Link to="/" aria-label="ARCMAIL home page" className="flex h-11 shrink-0 items-center gap-2.5 px-2 text-[15px] font-medium tracking-[-0.03em]"><LogoTile className="size-7 rounded-[8px]" />ARCMAIL</Link>
        <nav aria-label="Main" className="isolate mt-3 flex min-h-0 flex-1 flex-col overflow-y-auto">
          <ul className="space-y-1">
            {pages.map((p) => {
              const here = isHere(p, pathname)
              const badge = badges[p.to]
              return (
                <li key={p.to}>
                  <NavLink to={addressOf(p)} aria-current={here ? 'page' : undefined} className={`relative flex h-10 items-center gap-3 rounded-full px-3 text-[14px] transition-colors ${here ? 'font-medium text-ink' : 'text-soft hover:text-ink'}`}>
                    {here && <motion.span layoutId="menu" transition={spring} className="absolute inset-0 -z-10 rounded-full bg-well" />}
                    <Icon path={p.icon} className="size-[18px]" />{p.name}
                    {badge && <span title={`${badge[0]} ${badge[1]}`} className={`ml-auto min-w-5 rounded-[7px] px-1.5 text-center text-[12px] leading-5 font-medium tabular-nums ${badge[2] ? 'bg-red text-white' : 'text-mute'}`}>{badge[0]}<span className="sr-only"> {badge[1]}</span></span>}
                  </NavLink>
                </li>
              )
            })}
          </ul>
          <Link to={ask.to} aria-expanded={ask.open} className={`mt-4 flex h-10 shrink-0 items-center gap-3 rounded-full border px-3 text-[14px] transition-colors hover:border-ink ${ask.open ? 'border-ink font-medium' : 'border-edge text-soft hover:text-ink'}`}><Icon path={icons.chat} className="size-[18px]" />Ask</Link>
        </nav>
        <div className="mt-3 shrink-0 space-y-3">
          {step && (
            <div role="status" className="rounded-[1rem] bg-page p-3 text-[13px] leading-[18px]">
              <p>{working(step, user.gmail)}</p>
              <Progress step={step} label="Emails read" track="bg-[#dcdcdc]" className="mt-2.5" />
            </div>
          )}
          <div className="flex items-center gap-1">
            <NavLink to="/settings" title={user.email} aria-current={isHere(settings, pathname) ? 'page' : undefined} className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-full p-1 pr-3 transition-colors ${isHere(settings, pathname) ? 'bg-well' : 'hover:bg-page'}`}>
              <Avatar name={user.name} className="size-8 rounded-full text-[13px]" /><span className="text-[14px]">Settings</span>
            </NavLink>
            <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="grid size-8 shrink-0 place-items-center rounded-full text-mute transition-colors hover:bg-page hover:text-ink"><Icon path={icons.out} /></button>
          </div>
        </div>
      </div>
    </aside>
  )
}

/* The same places on phones. Every one shows its name, so nobody has to guess an icon. Signing out is in the settings there. */
function Dock() {
  const { user, step } = useApp()
  const { pathname } = useLocation()
  const badges = useBadges()
  const ask = useAsk()
  const item = 'relative flex h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[1rem] text-[11px] leading-[14px] transition-colors'
  const tab = (p) => {
    const here = isHere(p, pathname)
    const badge = badges[p.to]
    return (
      <NavLink key={p.to} to={addressOf(p)} aria-current={here ? 'page' : undefined} className={`${item} ${here ? 'font-medium text-ink' : 'text-mute'}`}>
        {here && <motion.span layoutId="dock" transition={spring} className="absolute inset-0 -z-10 rounded-[1rem] bg-well" />}
        <span className="relative"><Icon path={p.icon} className="size-[19px]" />{badge?.[2] && <span className="absolute -top-1.5 -right-2.5 min-w-4 rounded-full bg-red px-1 text-center text-[10px] leading-4 font-medium text-white tabular-nums">{badge[0]}<span className="sr-only"> {badge[1]}</span></span>}</span>{p.name}
      </NavLink>
    )
  }
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex flex-col items-center gap-2 px-3 lg:hidden">
      {step && <p role="status" className="max-w-full truncate rounded-full bg-paper px-4 py-2 text-[13px] leading-[18px] font-medium shadow-float">{working(step, user.gmail)}</p>}
      <nav aria-label="Main" className="pointer-events-auto isolate flex w-full max-w-[25rem] rounded-[1.4rem] bg-paper p-1.5 shadow-sheet">
        {pages.map(tab)}
        <Link to={ask.to} className={`${item} text-mute`}><Icon path={icons.chat} className="size-[19px]" />Ask</Link>
        {tab(settings)}
      </nav>
    </div>
  )
}

export default function Menu() {
  return <><SideMenu /><Dock /></>
}
