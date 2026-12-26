import { motion, useReducedMotion } from 'motion/react'

/* The way of something that goes from one hand to the next. The black ring shows where it is, `flying` moves a dot towards the last stop.
   `at` counts from 0. One more than the last stop means that it has arrived. */
export default function Steps({ label, stops, at, flying = false, halted = false }) {
  const calm = useReducedMotion()
  return (
    <ol aria-label={label} style={{ gridTemplateColumns: `repeat(${stops.length}, minmax(0, 1fr))` }} className="grid text-center text-[13px] leading-[18px]">
      {stops.map((s, i) => {
        const here = at === i && !halted
        return (
          <li key={i} aria-current={here ? 'step' : undefined} className={`relative ${i > at ? 'text-mute' : ''}`}>
            {i > 0 && (
              <svg aria-hidden="true" viewBox="0 0 100 4" preserveAspectRatio="none" className="absolute top-[17px] right-[calc(50%+1.5rem)] left-[calc(-50%+1.5rem)] h-1 w-[calc(100%-3rem)] overflow-visible">
                <path d="M0 2H100" vectorEffect="non-scaling-stroke" strokeWidth="1.5" className={`transition-colors duration-500 ${i <= at ? 'stroke-ink' : 'stroke-edge'}`} />
              </svg>
            )}
            {here && i === stops.length - 1 && flying && !calm && <motion.span aria-hidden="true" className="absolute top-[15px] size-2 rounded-full bg-ink" initial={{ left: '-32%' }} animate={{ left: '32%' }} transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }} />}
            <span className={`relative mx-auto grid size-9 place-items-center rounded-[11px] border bg-paper transition-shadow duration-500 ${here ? 'border-transparent ring-[1.5px] ring-ink' : i < at ? 'border-ink' : 'border-edge'}`}>{s.icon}</span>
            <span className="mt-1.5 block">{s.name}</span>
            {here && s.note && <span className="block text-mute first-letter:uppercase">{s.note}</span>}
          </li>
        )
      })}
    </ol>
  )
}
