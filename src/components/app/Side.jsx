import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { useApp } from '../../lib/store.jsx'
import Chat from '../chat/Chat.jsx'
import AdSheet from '../jobs/AdSheet.jsx'
import JobDetail from '../jobs/JobDetail.jsx'
import ProfileSheet from '../jobs/ProfileSheet.jsx'
import { ease } from '../motion.jsx'
import { InSide } from './Open.jsx'
import Reader from './Reader.jsx'

const WIDTH = 'min(36rem, 46vw)'
// These pages show their details at the right themselves, so the panel lies above them.
const split = ['/inbox', '/priority', '/jobs', '/replies']

/* What the address asks for: ?peek=e12 is an email, ?peek=j3 a job, ?peek=ask the chat. */
export function useSide() {
  const { pathname, state } = useLocation()
  const [params, setParams] = useSearchParams()
  const { emails, jobs } = useApp()
  const at = params.get('peek')
  const id = Number(at?.slice(1))
  const email = at?.[0] === 'e' ? emails.find((e) => e.id === id) : null
  const job = at?.[0] === 'j' ? jobs.find((j) => j.id === id) : null
  const go = (peek) => setParams((now) => { const next = new URLSearchParams(now); peek ? next.set('peek', peek) : next.delete('peek'); return next }, { replace: !peek })
  const open = at === 'ask' ? 'ask' : email || job ? at : null
  return { open, email, job, go, from: state?.from ?? null, room: open && !split.includes(pathname) ? WIDTH : '0px' }
}

/* A job needs the two sheets that belong to it. */
function Job({ job, close }) {
  const [sheet, setSheet] = useState(null)
  return (
    <>
      <JobDetail job={job} onBack={close} onProfile={() => setSheet('profile')} onAd={() => setSheet('ad')} />
      {sheet === 'profile' && <ProfileSheet onClose={() => setSheet(null)} />}
      {sheet === 'ad' && <AdSheet job={job} onClose={() => setSheet(null)} onRead={() => setSheet(null)} />}
    </>
  )
}

/* A panel beside every page: read an email, answer it, look at a job or ask something, without leaving the page. */
export default function Side({ side: { open, email, job, go, from } }) {
  const box = useRef(null)
  const opener = useRef(null)
  const close = () => go(null)
  const shut = useRef(close)
  shut.current = close
  useEffect(() => {
    if (!open) { opener.current?.focus?.(); opener.current = null; return }
    opener.current ??= document.activeElement
    ;(box.current.querySelector('[data-first]') ?? box.current).focus({ preventScroll: true })
    const press = (e) => { if (e.key === 'Escape' && !document.querySelector('dialog[open], [data-popover][aria-expanded=true]')) shut.current() }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  }, [open])
  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          key="side" ref={box} tabIndex={-1} aria-label={open === 'ask' ? 'Ask' : 'Beside the page'} initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 28, transition: { duration: 0.15 } }} transition={{ duration: 0.3, ease }}
          style={{ '--width': WIDTH }} className="fixed inset-0 z-40 flex flex-col bg-paper outline-none lg:inset-y-3 lg:right-3 lg:left-auto lg:w-(--width) lg:overflow-hidden lg:rounded-[1.6rem] lg:shadow-sheet lg:ring-1 lg:ring-ink/5"
        >
          <InSide value={{ close, back: from ? () => go(from) : null }}>
            {open === 'ask' ? <Chat /> : email ? <Reader key={email.id} email={email} onBack={close} /> : <Job key={job.id} job={job} close={close} />}
          </InSide>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
