import { Link } from 'react-router-dom'
import { LogoTile } from '../ui.jsx'

const links = [['How it works', '#how'], ['Features', '#features'], ['Job tracker', '#jobs'], ['Questions', '#questions']]

export default function Header() {
  return (
    <>
      <p className="relative z-20 border-b border-line bg-page px-3 py-1.5 text-center text-[0.8125rem] leading-5 text-balance lg:text-[0.875rem]">
        New: ARCMAIL now tracks your job applications. <a href="#jobs" className="ml-1 font-semibold whitespace-nowrap underline underline-offset-4">See how</a>
      </p>
      <header className="sticky top-3 z-30 mx-auto mt-3 w-[calc(100%-1.5rem)] max-w-[max(50rem,660px)]">
        <nav aria-label="Main" className="flex h-13 items-center justify-between rounded-full bg-paper/95 pr-1.5 pl-4 shadow-float lg:grid lg:h-12 lg:min-h-[42px] lg:grid-cols-[1fr_auto_1fr]">
          <a href="#top" className="flex items-center gap-2 text-[1.1rem] font-semibold tracking-[-0.03em]"><LogoTile className="size-7 rounded-[0.5rem]" />ARCMAIL</a>
          <div className="hidden gap-7 text-[max(0.95rem,13px)] text-mute lg:flex">
            {links.map(([name, to]) => <a key={to} href={to} className="transition-colors hover:text-ink">{name}</a>)}
          </div>
          <div className="flex items-center gap-1 justify-self-end text-[max(0.95rem,13px)] font-medium">
            <Link to="/signin" className="flex h-10 items-center rounded-full px-3.5 transition-colors hover:bg-page lg:h-9 lg:min-h-[32px]">Log in</Link>
            <Link to="/signup" className="flex h-10 items-center rounded-full bg-ink px-4 text-white transition-colors hover:bg-[#2b2b2b] lg:h-9 lg:min-h-[32px]">Sign up</Link>
          </div>
        </nav>
      </header>
    </>
  )
}
