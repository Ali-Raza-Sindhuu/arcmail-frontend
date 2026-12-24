import { Link } from 'react-router-dom'
import { LogoTile } from '../ui.jsx'

const links = [['How it works', '#how'], ['Features', '#features'], ['Job tracker', '#jobs'], ['Questions', '#questions']]

export default function Header() {
  return (
    <>
      <p className="relative z-20 border-b border-line bg-page py-2.5 text-center text-[0.9rem] leading-5">
        New: ARCMAIL now tracks your job applications. <a href="#jobs" className="ml-1 font-semibold underline underline-offset-4">See how</a>
      </p>
      <header className="sticky top-3 z-30 mx-auto mt-3 w-[calc(100%-1.5rem)] max-w-[77.25rem] lg:w-[80.5%]">
        <nav aria-label="Main" className="flex h-16 items-center justify-between rounded-full bg-paper/95 pr-2 pl-5 shadow-float lg:grid lg:grid-cols-[1fr_auto_1fr] lg:pl-6">
          <a href="#top" className="flex items-center gap-2.5 text-[1.3rem] font-semibold tracking-[-0.03em]"><LogoTile className="size-8 rounded-[0.6rem]" />ARCMAIL</a>
          <div className="hidden gap-8 text-[1.0625rem] text-mute lg:flex">
            {links.map(([name, to]) => <a key={to} href={to} className="transition-colors hover:text-ink">{name}</a>)}
          </div>
          <div className="flex items-center gap-1.5 justify-self-end text-[1rem] font-medium">
            <Link to="/signin" className="flex h-11 items-center rounded-full bg-page px-4 transition-colors hover:bg-well">Log in</Link>
            <Link to="/signup" className="flex h-11 items-center rounded-full bg-ink px-5 text-white transition-colors hover:bg-[#2b2b2b]">Sign up</Link>
          </div>
        </nav>
      </header>
    </>
  )
}
