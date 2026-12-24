import { Link } from 'react-router-dom'

export const wrap = 'mx-auto w-full max-w-[77.25rem] px-5 lg:px-0 lg:w-[80.5%]'
export const title = 'text-[2.6rem] leading-[1.04] font-medium tracking-[-0.045em] sm:text-[3.5rem] lg:text-[5.35rem] lg:leading-[5.3rem]'
export const lead = 'text-[1.0625rem] leading-[1.6] text-mute lg:text-[1.3rem] lg:leading-[1.97rem]'

export function Pill({ to, className = '', children }) {
  return <Link to={to} className={`inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-ink px-7 text-[1.0625rem] font-medium text-white shadow-float transition-[background-color,transform] hover:bg-[#2b2b2b] active:scale-[0.98] lg:h-[3.45rem] ${className}`}>{children}</Link>
}

export function Tag({ tone = 'green', className = '', children }) {
  const tones = { green: 'bg-green-tint text-green', violet: 'bg-violet-tint text-violet', amber: 'bg-amber-tint text-amber', red: 'bg-red-tint text-red', grey: 'bg-well text-soft' }
  return <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-[0.4rem] px-2 py-[0.2rem] text-[0.875rem] leading-[1.2] font-medium ${tones[tone]} ${className}`}>{children}</span>
}
