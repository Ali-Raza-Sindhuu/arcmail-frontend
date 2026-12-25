import { Dock, Sentence, Wheel, useWheel } from '../Wheel.jsx'
import { useMedia } from '../motion.jsx'
import { Pill, title, wrap } from './parts.jsx'

export default function Phones() {
  const { stage, shown, turn, go, wait } = useWheel()
  const angle = useMedia('(min-width: 640px)') ? 7.9 : 6.7
  return (
    <section className="pt-28 text-center lg:pt-[9rem]">
      <div className={wrap}>
        <h2 className={`${title} mb-4 lg:mb-[1.1rem]`}>Take ARCMAIL<br />with you</h2>
        <Sentence turn={turn} className="text-[1.05rem] leading-7 tracking-[-0.01em] text-mute lg:text-[1.4rem] lg:leading-8" />
      </div>
      <div ref={stage} {...wait} className="relative overflow-hidden pt-[30rem]">
        <Wheel turn={turn} go={go} shown={shown} angle={angle} />
        <div className="relative z-20 px-5 pb-10">
          <Dock turn={turn} go={go} names />
          <Pill to="/signup" className="mt-9">Open ARCMAIL</Pill>
          <p className="mt-4 text-[0.95rem] text-mute">It runs in your phone's browser. There is no app to install.</p>
        </div>
      </div>
    </section>
  )
}
