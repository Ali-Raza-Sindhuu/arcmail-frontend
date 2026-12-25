import { Link } from 'react-router-dom'
import Tiles from './Tiles.jsx'
import { Pill, wrap } from './parts.jsx'

export default function Closing() {
  return (
    <div className="relative overflow-hidden pt-32 lg:pt-[10.5rem]">
      <Tiles rows={4} className="bottom-0" blobs={[['orange', 410, 170, 230, 75], ['pink', 900, 230, 200, 70], ['purple', 1160, 100, 190, 80]]} />
      <section className="relative px-5 text-center">
        <h2 className="text-[3.6rem] leading-none font-medium tracking-[-0.055em] lg:text-[7.35rem]">Read less mail</h2>
        <p className="mx-auto mt-7 max-w-[24rem] text-[1.15rem] leading-[1.95rem] text-mute lg:text-[1.25rem]">Let ARCMAIL go through your inbox, so you can do the work</p>
        <Pill to="/signup" className="mt-9">Get started for free</Pill>
      </section>
      <footer className={`relative ${wrap} flex flex-wrap items-center justify-between gap-x-10 gap-y-3 pt-40 pb-14 text-[1rem] font-medium lg:pt-[10rem]`}>
        <p>© 2026 ARCMAIL</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-3">
          {[['How it works', '#how'], ['Features', '#features'], ['Questions', '#questions']].map(([name, to]) => <li key={to}><a href={to} className="underline decoration-ink/40 underline-offset-4 hover:decoration-ink">{name}</a></li>)}
          {[['Privacy', '/privacy'], ['Terms', '/terms'], ['Log in', '/signin']].map(([name, to]) => <li key={to}><Link to={to} className="underline decoration-ink/40 underline-offset-4 hover:decoration-ink">{name}</Link></li>)}
        </ul>
      </footer>
    </div>
  )
}
