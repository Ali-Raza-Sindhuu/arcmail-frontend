import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Icon, icons } from '../ui.jsx'

/* The settings follow the way of an email. What comes after it is about the account. */
const way = [
  { id: 'read', name: 'I read', icon: icons.mail },
  { id: 'sort', name: 'I sort', icon: icons.rank },
  { id: 'write', name: 'I write', icon: icons.pen },
  { id: 'send', name: 'I send', icon: icons.send },
  { id: 'tell', name: 'I tell you', icon: icons.bell },
]
const account = [
  { id: 'you', name: 'You', icon: icons.person },
  { id: 'security', name: 'Security', icon: icons.lock },
  { id: 'data', name: 'Your data', icon: icons.save },
]
const spring = { type: 'spring', stiffness: 320, damping: 32 }

/* Says which part is on the screen, and goes to another one. `box` holds the parts. */
export function useWay(box) {
  const [at, setAt] = useState(way[0].id)
  // While the page moves to a part the user has picked, the ones it passes do not count.
  const quietUntil = useRef(0)
  useEffect(() => {
    const page = box.current.closest('main')
    const look = () => {
      if (Date.now() < quietUntil.current) return
      const parts = [...box.current.querySelectorAll('section[id]')]
      const edge = page.getBoundingClientRect().top + page.clientHeight * 0.4
      const end = page.scrollTop + page.clientHeight > page.scrollHeight - 8
      setAt((end ? parts.at(-1) : parts.findLast((p) => p.getBoundingClientRect().top <= edge) ?? parts[0]).id)
    }
    look()
    page.addEventListener('scroll', look, { passive: true })
    return () => page.removeEventListener('scroll', look)
  }, [box])
  const go = (id, behavior = 'smooth') => {
    const part = document.getElementById(id)
    if (!part) return
    quietUntil.current = Date.now() + 1000
    setAt(id)
    part.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : behavior, block: 'start' })
  }
  return [at, go]
}

/* On wide screens a line beside the parts, on small ones a few buttons above them. */
export default function Way({ at, onGo, className = '' }) {
  const stop = (s, i, list) => {
    const here = at === s.id
    return (
      <li key={s.id} className="xl:relative xl:pb-6 xl:last:pb-0">
        {list === way && i < way.length - 1 && <span aria-hidden="true" className="absolute top-[2.4rem] bottom-0 left-[17px] w-px bg-edge max-xl:hidden" />}
        <button type="button" aria-current={here ? 'true' : undefined} onClick={() => onGo(s.id)} className={`group flex items-center rounded-full text-[14px] leading-5 transition-colors max-xl:h-9 max-xl:gap-1.5 max-xl:border max-xl:border-edge max-xl:bg-paper max-xl:px-3 max-xl:text-[13px] xl:gap-3 ${here ? 'font-medium text-ink' : 'text-mute hover:text-ink'}`}>
          <span className={`relative grid shrink-0 place-items-center transition-colors xl:size-[34px] xl:rounded-[11px] ${here ? 'xl:bg-ink xl:text-white' : 'xl:bg-paper xl:text-soft'}`}>
            {here && <motion.span layoutId="way" transition={spring} className="absolute -inset-[3px] rounded-[14px] border border-ink max-xl:hidden" />}
            <Icon path={s.icon} className="size-4" />
          </span>
          {s.name}
        </button>
      </li>
    )
  }
  return (
    <nav aria-label="Parts of the settings" className={className}>
      <ol className="flex flex-wrap gap-1.5 xl:block">{way.map(stop)}</ol>
      <ul className="flex flex-wrap gap-1.5 max-xl:mt-1.5 xl:mt-5 xl:block xl:border-t xl:border-edge xl:pt-5 xl:[&>li]:pb-2.5">{account.map(stop)}</ul>
    </nav>
  )
}
