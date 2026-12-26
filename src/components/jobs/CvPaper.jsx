import { motion } from 'motion/react'
import { ease } from '../motion.jsx'

const sheet = 'rounded-[6px] bg-paper shadow-[0_1px_2px_rgb(15_15_15/0.08),0_18px_40px_-22px_rgb(15_15_15/0.35)]'

/* The words the job asks for, with a gray marker. */
function Text({ asked, children }) {
  if (!asked || !children) return children
  return children.split(asked).map((part, i) => (i % 2 ? <mark key={i} className="rounded-[4px] bg-ink/[0.09] px-[3px] text-inherit">{part}</mark> : part))
}

function Part({ name, children }) {
  return <section className="mt-5"><h4 className="border-b border-edge pb-1 text-[12px] leading-4 font-semibold text-mute">{name}</h4><div className="mt-2.5">{children}</div></section>
}

function Stations({ name, list, asked }) {
  if (!list.length) return null
  return (
    <Part name={name}>
      <ul className="space-y-3">
        {list.map((s, i) => (
          <li key={i}>
            <p className="flex items-baseline justify-between gap-4"><span className="font-semibold">{[s.title, s.place].filter(Boolean).join(', ')}</span><span className="shrink-0 text-[12px] text-mute">{s.when}</span></p>
            {s.tools && <p className="text-[12px] leading-[18px] text-mute"><Text asked={asked}>{s.tools}</Text></p>}
            <ul className="mt-0.5 space-y-0.5">{s.points.map((p, n) => <li key={n} className="relative pl-3.5 before:absolute before:top-[8px] before:left-0.5 before:size-[3.5px] before:rounded-full before:bg-mute"><Text asked={asked}>{p}</Text></li>)}</ul>
          </li>
        ))}
      </ul>
    </Part>
  )
}

/* The CV as it stands in the PDF, in a size that can be read on a screen. */
export default function CvPaper({ cv, asked = null, className = '' }) {
  const between = (list) => list.map((text, i) => <span key={i}>{i > 0 && <span className="text-mute">{' · '}</span>}<Text asked={asked}>{text}</Text></span>)
  return (
    <article aria-label={`CV of ${cv.name}`} className={`${sheet} px-6 py-7 text-[13px] leading-[19px] break-words sm:px-9 sm:py-9 ${className}`}>
      <h3 className="text-[24px] leading-7 font-semibold tracking-[-0.03em]">{cv.name}</h3>
      {cv.headline && <p className="mt-0.5 text-[14px] leading-5 text-mute"><Text asked={asked}>{cv.headline}</Text></p>}
      {cv.contact.length > 0 && <p className="mt-1.5 text-[12px] leading-[18px]">{cv.contact.join(' · ')}</p>}
      {cv.summary && <p className="mt-3 text-pretty"><Text asked={asked}>{cv.summary}</Text></p>}
      {cv.skills.length > 0 && <Part name="Skills"><p className="leading-[21px]">{between(cv.skills)}</p></Part>}
      <Stations name="Experience" list={cv.work} asked={asked} />
      <Stations name="Projects" list={cv.projects} asked={asked} />
      <Stations name="Education" list={cv.education} asked={asked} />
      {cv.languages.length > 0 && <Part name="Languages"><p>{between(cv.languages)}</p></Part>}
      {cv.more.length > 0 && <Part name="More">{cv.more.map((line, i) => <p key={i}>{line}</p>)}</Part>}
    </article>
  )
}

/* Lines that write themselves, one after the other, again and again. */
export function Lines({ widths, slow = 0.28, className = 'h-2' }) {
  return widths.map((width, i) => (
    <motion.span
      key={i} aria-hidden="true" style={{ width }} className={`block origin-left rounded-full bg-well ${className}`}
      initial={{ scaleX: 0 }} animate={{ scaleX: [0, 1, 1] }} transition={{ duration: widths.length * slow + 2.2, times: [0, 0.22, 1], delay: i * slow, repeat: Infinity, repeatDelay: 0.3, ease }}
    />
  ))
}

const cvLines = ['88%', '94%', '61%', '0%', '34%', '90%', '82%', '70%', '0%', '41%', '86%', '92%', '55%', '0%', '29%', '78%', '64%']
/* The sheet while the agent works on it. `still` is one that is done, but not here yet. */
export function BlankCv({ still = false }) {
  return (
    <div className={`${sheet} min-h-[34rem] px-9 py-9`}>
      <span aria-hidden="true" className="block h-5 w-2/5 rounded-full bg-[#d6d6d6]" />
      <span aria-hidden="true" className="mt-2.5 block h-2.5 w-3/5 rounded-full bg-well" />
      <div className="mt-7 space-y-3">{still ? cvLines.map((width, i) => <span key={i} aria-hidden="true" style={{ width }} className="block h-2 rounded-full bg-well" />) : <Lines widths={cvLines} />}</div>
    </div>
  )
}

/* Two small sheets, the CV and the email, for the place where an application starts. They spread a little under the cursor. */
export function Papers({ working = false, className = '' }) {
  const page = 'absolute top-2 h-[74px] w-[56px] rounded-[5px] border border-edge bg-paper p-2 shadow-[0_6px_14px_-8px_rgb(15_15_15/0.4)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
  const lines = (list) => (working ? <Lines widths={list} slow={0.2} className="h-[3px]" /> : list.map((width, i) => <span key={i} style={{ width }} className="block h-[3px] rounded-full bg-[#dadada]" />))
  return (
    <span aria-hidden="true" className={`relative block h-[92px] w-[104px] shrink-0 ${className}`}>
      <span className={`${page} left-1 -rotate-6 group-hover/apply:-translate-x-1 group-hover/apply:-rotate-9`}><span className="mb-1.5 block h-[5px] w-3/5 rounded-full bg-ink" /><span className="block space-y-[4px]">{lines(['90%', '70%', '95%', '60%', '85%', '45%'])}</span></span>
      <span className={`${page} right-1 rotate-5 group-hover/apply:translate-x-1 group-hover/apply:rotate-8`}><span className="mb-2 block h-[4px] w-2/5 rounded-full bg-[#a8a8a8]" /><span className="block space-y-[4px]">{lines(['100%', '85%', '92%', '40%'])}</span></span>
    </span>
  )
}
