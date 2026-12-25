import { Dock, Sentence, Wheel, useWheel } from './Wheel.jsx'
import { title } from './landing/parts.jsx'

/* The phones of the home page, next to the login on a desktop. */
export default function AuthPanel() {
  const { stage, shown, turn, go, wait } = useWheel()
  return (
    <aside aria-label="What ARCMAIL looks like" className="sticky top-2 m-2 hidden h-[calc(100svh-16px)] min-h-[37rem] flex-col self-start overflow-hidden rounded-[1.9rem] bg-well text-center [--ground:var(--color-well)] lg:flex">
      {/* The heading shows when there is room for it. */}
      <div className="flex flex-1 flex-col items-center justify-center px-8 pt-5 [container-type:size]">
        <h2 className={`${title} mb-4 hidden [@container(min-height:15rem)]:block`}>Take ARCMAIL<br />with you</h2>
        <Sentence turn={turn} className="text-[1.65rem] leading-[2rem] font-medium tracking-[-0.035em]" />
      </div>
      <div ref={stage} {...wait} className="relative h-[33.4rem] shrink-0">
        <Wheel turn={turn} go={go} shown={shown} />
        <div className="absolute inset-x-0 bottom-5 z-20"><Dock turn={turn} go={go} /></div>
      </div>
    </aside>
  )
}
