import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { count, sum } from '../../lib/inbox.js'
import { working } from '../../lib/steps.js'
import { useApp } from '../../lib/store.jsx'
import { ease } from '../motion.jsx'
import Avatar from './Avatar.jsx'
import { Icon, LogoTile, icons } from '../ui.jsx'
import { Progress } from './parts.jsx'

/* Pages that belong together stand together. */
const groups = [
  [
    { to: '/dashboard', name: 'Overview', icon: icons.home },
    { to: '/ask', name: 'Ask', icon: icons.chat },
  ],
  [
    { to: '/inbox', name: 'All emails', short: 'Emails', icon: icons.mail },
    { to: '/priority', name: 'Priority', icon: icons.rank },
    { to: '/categories', name: 'Categories', icon: icons.folder },
  ],
  [
    { to: '/tasks', name: 'Tasks', icon: icons.list },
    { to: '/replies', name: 'Replies', icon: icons.reply },
    { to: '/jobs', name: 'Jobs', icon: icons.jobs },
  ],
  [
    { to: '/rules', name: 'Rules', icon: icons.rules },
    { to: '/activity', name: 'Activity', icon: icons.pulse },
  ],
]
const pages = groups.flat()
const settings = { to: '/settings', name: 'Settings', icon: icons.sliders }
// On phones the dock has room for four pages. The others are behind "More".
const docked = ['/dashboard', '/inbox', '/tasks', '/replies'].map((to) => pages.find((p) => p.to === to))
const spring = { type: 'spring', stiffness: 380, damping: 34 }

/* How many things wait on a page: [number, what it counts]. */
function useBadges() {
  const { emails, tasks, replies } = useApp()
  const waiting = {
    '/priority': [emails.filter((e) => !e.done && e.level === 'Critical').length, 'critical'],
    '/tasks': [tasks.length, 'to do'],
    '/replies': [replies.filter((r) => r.status === 'waiting' && !r.email?.done).length, 'waiting for you'],
  }
  return (to) => (waiting[to]?.[0] ? waiting[to] : null)
}

function Badge({ of }) {
  if (!of) return null
  return <span title={of.join(' ')} className="ml-auto min-w-5 rounded-[7px] bg-ink px-1.5 text-center text-[12px] leading-5 font-medium text-white tabular-nums">{of[0]}</span>
}

/* What the agent does right now, on every page. While it rests: what the user does not have to look at. */
function AgentCard() {
  const { step, user, emails } = useApp()
  const calm = sum(emails.map((e) => (e.read && !e.done && !e.needs_action ? 1 : 0)))
  if (step) {
    return (
      <div role="status" className="rounded-[1rem] bg-page p-3 text-[13px] leading-[18px]">
        <p className="font-medium">{working(step, user.gmail)}</p>
        <Progress step={step} label="Emails read" track="bg-[#dcdcdc]" className="mt-2.5" />
      </div>
    )
  }
  if (!calm) return null
  return (
    <div className="rounded-[1rem] bg-page p-3 text-[13px] leading-[18px] [@media(max-height:760px)]:hidden">
      <p className="text-[14px] font-medium">{count(calm, 'email')} can wait</p>
      <p className="mt-0.5 text-mute">Newsletters, offers and notes that need nothing from you.</p>
    </div>
  )
}

function SideMenu() {
  const { user, signOut } = useApp()
  const badge = useBadges()
  return (
    <aside className="hidden h-svh p-3 pr-0 lg:block">
      <div className="flex h-full flex-col rounded-[1.6rem] bg-paper p-3 shadow-float">
        <Link to="/" aria-label="ARCMAIL home page" className="flex h-11 shrink-0 items-center gap-2.5 px-2 text-[15px] font-medium tracking-[-0.03em]"><LogoTile className="size-7 rounded-[8px]" />ARCMAIL</Link>
        <nav aria-label="Main" className="isolate mt-2 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto short:gap-2">
          {groups.map((group) => (
            <ul key={group[0].to} className="space-y-0.5">
              {group.map((p) => (
                <li key={p.to}>
                  <NavLink to={p.to} className={({ isActive }) => `relative flex h-9 items-center gap-2.5 rounded-full px-3 text-[14px] transition-colors short:h-8 ${isActive ? 'font-medium text-ink' : 'text-soft hover:text-ink'}`}>
                    {({ isActive }) => (
                      <>
                        {isActive && <motion.span layoutId="menu" transition={spring} className="absolute inset-0 -z-10 rounded-full bg-well" />}
                        <Icon path={p.icon} className="size-[17px]" />{p.name}<Badge of={badge(p.to)} />
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          ))}
        </nav>
        <div className="mt-3 shrink-0 space-y-3">
          <AgentCard />
          <div className="flex items-center gap-1">
            <NavLink to="/settings" title={user.email} className={({ isActive }) => `flex min-w-0 flex-1 items-center gap-2.5 rounded-full p-1 pr-3 transition-colors ${isActive ? 'bg-well' : 'hover:bg-page'}`}>
              <Avatar name={user.name} className="size-8 rounded-full text-[13px]" />
              <span className="min-w-0 text-[13px] leading-[17px]"><span className="block truncate font-medium">{user.name}</span><span className="block text-[12px] text-mute">Settings</span></span>
            </NavLink>
            <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="grid size-8 shrink-0 place-items-center rounded-full text-mute transition-colors hover:bg-page hover:text-ink"><Icon path={icons.out} /></button>
          </div>
        </div>
      </div>
    </aside>
  )
}

/* The floating menu below the phones of the login page, here on real phones. Only the open page shows its name. */
function Dock() {
  const { user, step, signOut } = useApp()
  const { pathname } = useLocation()
  const badge = useBadges()
  const [open, setOpen] = useState(false)
  useEffect(() => { setOpen(false) }, [pathname])
  const more = [...pages.filter((p) => !docked.includes(p)), settings]
  const inMore = more.some((p) => p.to === pathname)
  const item = 'relative flex h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-[14px] font-medium transition-colors'

  return (
    <div className="lg:hidden">
      <AnimatePresence>
        {open && (
          <>
            <motion.div key="shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-ink/25" />
            <motion.div key="more" id="more" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }} transition={{ duration: 0.3, ease }} className="fixed inset-x-3 bottom-[5.25rem] z-30 mx-auto max-w-96 rounded-[1.6rem] bg-paper p-3 shadow-sheet">
              <ul>
                {more.map((p) => (
                  <li key={p.to}><NavLink to={p.to} className={({ isActive }) => `flex h-12 items-center gap-3 rounded-full px-4 text-[14px] ${isActive ? 'bg-well font-medium' : ''}`}><Icon path={p.icon} className="size-[18px]" />{p.name}<Badge of={badge(p.to)} /></NavLink></li>
                ))}
              </ul>
              <div className="mt-2 flex items-center gap-3 border-t border-line px-3 pt-3">
                <Avatar name={user.name} className="size-9 rounded-full text-[14px]" />
                <span className="min-w-0 text-[14px] leading-[18px]"><span className="block truncate font-medium">{user.name}</span><span className="block truncate text-[13px] text-mute">{user.email}</span></span>
                <button type="button" onClick={signOut} className="ml-auto flex h-10 shrink-0 items-center gap-2 rounded-full border border-edge px-3.5 text-[14px] font-medium"><Icon path={icons.out} />Sign out</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex flex-col items-center gap-2 px-3">
        {step && <p role="status" className="max-w-full truncate rounded-full bg-paper px-4 py-2 text-[13px] leading-[18px] font-medium shadow-float">{working(step, user.gmail)}</p>}
        <nav aria-label="Main" className="pointer-events-auto isolate flex gap-0.5 rounded-full bg-paper p-1.5 shadow-sheet">
          {docked.map((p) => {
            const here = pathname === p.to
            return (
              <NavLink key={p.to} to={p.to} aria-label={p.name} className={`${item} ${here ? 'text-ink' : 'text-mute'}`}>
                {here && <motion.span layoutId="dock" transition={spring} className="absolute inset-0 -z-10 rounded-full bg-well" />}
                <Icon path={p.icon} className="size-[18px]" />{here && (p.short ?? p.name)}
                {!here && badge(p.to) && <span className="absolute top-2 right-2 size-2 rounded-full border-2 border-paper bg-ink box-content" />}
              </NavLink>
            )
          })}
          <button type="button" aria-expanded={open} aria-controls="more" onClick={() => setOpen(!open)} className={`${item} ${open || inMore ? 'text-ink' : 'text-mute'}`}>
            {inMore && <motion.span layoutId="dock" transition={spring} className="absolute inset-0 -z-10 rounded-full bg-well" />}
            <Icon path={icons.more} className="size-5 [stroke-width:2.6]" /><span className={inMore ? '' : 'sr-only'}>More</span>
          </button>
        </nav>
      </div>
    </div>
  )
}

export default function Menu() {
  return <><SideMenu /><Dock /></>
}
