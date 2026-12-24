import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar, Icon, icons } from '../ui.jsx'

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

/* An email with ARCMAIL's draft under it, as in the app. */
export function Thread({ subject, tag, tone, from, when, text, to, draft, className = '' }) {
  const [copied, setCopied] = useState(false)
  const copy = () => navigator.clipboard.writeText(draft).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600) }, () => {})
  return (
    <div className={`flex flex-1 flex-col p-4 lg:px-[1.15rem] lg:pt-[1.2rem] lg:pb-3 ${className}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <h3 className="text-[1.25rem] leading-7 font-semibold tracking-[-0.015em]">{subject}</h3>
        <Tag tone={tone}>{tag}</Tag>
      </div>
      <div className="mt-3.5 flex gap-3">
        <Avatar name={from} className="size-[2.45rem] rounded-[0.65rem] text-[1rem]" />
        <div className="min-w-0 text-[1.03rem] leading-[1.55rem]">
          <p><span className="font-semibold">{from}</span> <span className="ml-1 text-mute">{when}</span></p>
          <p className="mt-0.5 whitespace-pre-line text-soft">{text}</p>
        </div>
      </div>
      {draft && (
        <div className="mt-auto rounded-[0.9rem] border border-line bg-paper p-4 shadow-[0_6px_18px_-10px_rgb(15_15_15/0.18)]">
          <div className="flex items-center justify-between gap-3 text-[0.95rem]">
            <span><span className="text-mute">To:</span> <span className="ml-1 font-medium">{to}</span></span>
            <Tag><Icon path={icons.spark} className="size-[0.95rem]" />Draft ready</Tag>
          </div>
          <p className="mt-2.5 text-[1.03rem] leading-[1.58rem]">{draft}</p>
          <div className="mt-5 flex items-center justify-between gap-3">
            <span className="text-[0.875rem] text-mute">You send it, not ARCMAIL</span>
            <button type="button" onClick={copy} className="inline-flex h-[2.4rem] w-[6.6rem] items-center justify-center gap-2 rounded-[0.6rem] bg-ink text-[1rem] font-medium text-white transition-colors hover:bg-[#2b2b2b]">
              <Icon path={copied ? icons.check : icons.copy} className="size-[1.05rem]" />{copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
