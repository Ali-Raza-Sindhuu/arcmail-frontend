import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { AnimatePresence, motion, useScroll } from 'motion/react'
import { Link } from 'react-router-dom'
import SmoothScroll from '../components/SmoothScroll.jsx'
import Tiles from '../components/landing/Tiles.jsx'
import { lead, title, wrap } from '../components/landing/parts.jsx'
import Choice from '../components/Choice.jsx'
import Marker from '../components/legal/Marker.jsx'
import Mistake from '../components/legal/Mistake.jsx'
import { ease } from '../components/motion.jsx'
import { Icon, LogoTile, icons } from '../components/ui.jsx'
import { legal, updated } from '../data/legal.jsx'

const pages = [['privacy', 'Privacy', '/privacy'], ['terms', 'Terms', '/terms']]
const pictures = { privacy: Marker, terms: Mistake }
const link = 'underline decoration-ink/40 underline-offset-4 hover:decoration-ink'
// How the full text looks. The texts themselves are plain paragraphs and lists.
const prose = 'max-w-[45rem] text-[1.0625rem] leading-[1.75] text-soft lg:text-[max(1.12rem,14px)] [&>*+*]:mt-4 [&_a]:text-ink [&_a]:underline [&_a]:decoration-ink/40 [&_a]:underline-offset-4 [&_a:hover]:decoration-ink [&_li]:pl-1 [&_li+li]:mt-2 [&_strong]:font-medium [&_strong]:text-ink [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:marker:text-[#a5a6a2]'

function Header({ page }) {
  return (
    <header className="sticky top-3 z-30 mx-auto mt-3 w-[calc(100%-1.5rem)] max-w-[max(50rem,660px)] print:hidden">
      <nav aria-label="Main" className="grid h-13 grid-cols-[1fr_auto] items-center rounded-full bg-paper pr-1.5 pl-3.5 shadow-float sm:grid-cols-[1fr_auto_1fr] lg:h-12 lg:min-h-[42px] lg:pl-4">
        <Link to="/" aria-label="ARCMAIL home" className="flex items-center gap-2 text-[1.1rem] font-semibold tracking-[-0.03em]"><LogoTile className="size-7 rounded-[0.5rem]" /><span className="max-[359px]:hidden">ARCMAIL</span></Link>
        <Choice label="Pages" options={pages} value={page} className="lg:p-[0.2rem]" />
        <div className="flex items-center gap-1 justify-self-end text-[max(0.95rem,13px)] font-medium max-sm:hidden">
          <Link to="/signin" className="flex h-10 items-center rounded-full px-3.5 transition-colors hover:bg-page lg:h-9 lg:min-h-[32px]">Log in</Link>
          <Link to="/signup" className="flex h-10 items-center rounded-full bg-ink px-4 text-white transition-colors hover:bg-[#2b2b2b] lg:h-9 lg:min-h-[32px]">Sign up</Link>
        </div>
      </nav>
    </header>
  )
}

/* On phones the list of parts waits at the bottom of the screen, where the thumb is. */
function Dock({ parts, at, area }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const { scrollYProgress } = useScroll({ target: area, offset: ['start 40%', 'end 90%'] })
  useEffect(() => {
    if (!open) return
    const close = (e) => { if (!box.current.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])
  return (
    <div ref={box} className="sticky bottom-3 z-20 mt-6 lg:hidden print:hidden" onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }}>
      <AnimatePresence>
        {open && (
          <motion.ol initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.3, ease }} className="absolute inset-x-0 bottom-[3.6rem] max-h-[60svh] origin-bottom overflow-y-auto rounded-[1.5rem] bg-paper p-2 shadow-sheet">
            {parts.map((part, i) => <li key={part.id}><a href={`#${part.id}`} onClick={() => setOpen(false)} aria-current={at === i ? 'true' : undefined} className={`flex h-11 items-center rounded-[1rem] px-4 ${at === i ? 'bg-page font-medium' : 'text-soft'}`}>{part.name}</a></li>)}
          </motion.ol>
        )}
      </AnimatePresence>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="relative flex h-12 w-full items-center gap-3 overflow-hidden rounded-full bg-ink px-5 text-left font-medium text-white shadow-float">
        <span className="text-[#b9bbbd] tabular-nums">{at + 1}/{parts.length}</span>
        <span className="min-w-0 flex-1 truncate">{parts[at].name}</span>
        <Icon path="M6 14l6-6 6 6" className={`size-5 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
        <motion.span aria-hidden="true" style={{ scaleX: scrollYProgress }} className="absolute inset-x-5 bottom-0 h-[2px] origin-left bg-white/70" />
      </button>
    </div>
  )
}

/* The part that crosses a line in the upper third of the screen is the one being read. */
function useReading(parts) {
  const [at, setAt] = useState(0)
  useEffect(() => {
    setAt(0)
    const watch = new IntersectionObserver((seen) => {
      const now = seen.find((entry) => entry.isIntersecting)
      if (now) setAt(parts.findIndex((part) => part.id === now.target.id))
    }, { rootMargin: '-30% 0px -70% 0px' })
    parts.forEach((part) => watch.observe(document.getElementById(part.id)))
    return () => watch.disconnect()
  }, [parts])
  return at
}

export default function Legal({ page }) {
  const { title: name, lead: about, parts } = legal[page]
  const Picture = pictures[page]
  const [other, , to] = pages.find(([key]) => key !== page)
  const [mode, setMode] = useState('full')
  const area = useRef(null)
  const at = useReading(parts)

  useEffect(() => {
    document.title = `${name} | ARCMAIL`
    const start = document.getElementById(location.hash.slice(1))
    if (start) start.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [name])

  // The part that is being read stays where it is while the text around it comes or goes.
  const pick = (next) => {
    const part = document.getElementById(parts[at].id)
    const top = () => part.getBoundingClientRect().top
    const before = Math.max(top(), 90)
    flushSync(() => setMode(next))
    window.scrollBy(0, top() - before)
  }

  return (
    <div id="top" className="overflow-x-clip">
      <SmoothScroll key={page} />
      <Header page={page} />
      <main className="relative -mt-16 pt-16 lg:-mt-15 lg:pt-15">
        <div aria-hidden="true" className="squares absolute inset-x-0 top-0 h-[44rem] [mask-image:linear-gradient(#000_50%,transparent)] print:hidden" />
        <motion.div key={page} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className={`relative ${wrap} grid gap-10 pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,38rem)] lg:items-center lg:gap-[4.5rem] lg:pt-[3.6rem] short:pt-[2.2rem]`}>
          <div>
            <h1 className={`${title} max-sm:text-[3.2rem]`}>{name}</h1>
            <p className={`mt-5 max-w-[27rem] lg:mt-[1.8rem] ${lead}`}>{about}</p>
            <p className="mt-5 text-[max(1rem,13px)] text-mute lg:mt-[1.8rem]">Last updated: {updated}</p>
          </div>
          <div className="print:hidden"><Picture /></div>
        </motion.div>

        <div className={`${wrap} grid pt-20 lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-[5rem] lg:pt-[7.5rem]`}>
          <div className="lg:sticky lg:top-[6rem] lg:self-start print:hidden">
            <Choice label="How much to read" options={[['full', 'Full text'], ['short', 'In short']]} value={mode} onPick={pick} className="bg-well max-lg:max-w-[20rem]" />
            <nav aria-label="Parts" className="relative mt-5 max-lg:hidden">
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2.55rem] rounded-[0.9rem] bg-paper shadow-float transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" style={{ transform: `translateY(${at * 100}%)` }} />
              <ol>
                {parts.map((part, i) => <li key={part.id}><a href={`#${part.id}`} aria-current={at === i ? 'true' : undefined} className={`relative flex h-[2.55rem] items-center px-4 text-[max(1rem,13px)] transition-colors duration-300 ${at === i ? 'font-medium text-ink' : 'text-mute hover:text-ink'}`}>{part.name}</a></li>)}
              </ol>
            </nav>
          </div>

          <div ref={area} className="max-lg:mt-4">
            {mode === 'short' && <p className="max-w-[45rem] pb-4 text-[1rem] leading-[1.6] text-mute max-lg:pt-2">These short answers help you to find your way. What counts is the full text.</p>}
            {parts.map((part) => (
              <section key={part.id} id={part.id} className={`scroll-mt-20 [overflow-anchor:none] lg:scroll-mt-[4.6rem] ${mode === 'full' ? 'pt-7 pb-12 lg:pb-[4.4rem] lg:last-of-type:min-h-[34rem]' : 'pt-5 pb-5'}`}>
                <h2 className="text-[2rem] leading-[1.1] font-medium tracking-[-0.04em] text-balance lg:text-[2.7rem]">{part.name}</h2>
                <div className="mt-4 flex max-w-[45rem] items-start gap-3 lg:mt-5">
                  <LogoTile className="mt-1 size-8 rounded-[0.6rem]" />
                  <p className="rounded-[1.15rem] rounded-tl-[0.35rem] bg-paper px-4 py-2.5 text-[1.1rem] leading-[1.65rem] font-medium tracking-[-0.01em] lg:px-5 lg:py-3 lg:text-[1.3rem] lg:leading-[1.95rem]"><span className="sr-only">In short: </span>{part.short}</p>
                </div>
                {mode === 'full' && <div className={`mt-6 lg:mt-7 ${prose}`}>{part.text}</div>}
              </section>
            ))}
            <Dock parts={parts} at={at} area={area} />
          </div>
        </div>
      </main>

      <div className="relative overflow-hidden pt-20 lg:pt-[7rem] print:hidden">
        <Tiles rows={4} className="bottom-0" blobs={[['orange', 1180, 160, 230, 75], ['pink', 700, 230, 200, 70], ['purple', 330, 120, 190, 80]]} />
        <p className="relative px-5 text-center">
          <Link to={to} className="group inline-block text-[2.6rem] leading-[1.04] font-medium tracking-[-0.05em] lg:text-[5.35rem]">
            Now read the<br />{legal[other].title}
            <span aria-hidden="true" className="ml-[0.18em] inline-block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[0.18em]">→</span>
          </Link>
        </p>
        <footer className={`relative ${wrap} flex flex-wrap items-center justify-between gap-x-10 gap-y-3 pt-28 pb-14 text-[1rem] font-medium lg:pt-[8rem]`}>
          <p>© 2026 ARCMAIL</p>
          <ul className="flex flex-wrap gap-6">
            <li><Link to="/" className={link}>Home</Link></li>
            <li><a href="#top" className={link}>Back to the top</a></li>
            <li><Link to="/signin" className={link}>Log in</Link></li>
          </ul>
        </footer>
      </div>
    </div>
  )
}
