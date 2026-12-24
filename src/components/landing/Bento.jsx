import { categories } from '../../data/categories.js'
import { Avatar, Icon, icons } from '../ui.jsx'
import { Tag, wrap } from './parts.jsx'

const card = 'rounded-[1.9rem] p-6 sm:p-10 lg:p-[3.25rem]'
const heading = 'text-[2.3rem] leading-[1.05] font-medium tracking-[-0.04em] lg:text-[3.45rem] lg:leading-[3.65rem]'
const stages = ['Applied', 'In review', 'Interview', 'Offer']

export default function Bento() {
  return (
    <section className={`${wrap} grid gap-[1.4rem] pt-24 lg:grid-cols-2 lg:pt-[7.5rem]`}>
      <div className={`flex flex-col bg-ink text-white lg:min-h-[38.9rem] ${card}`}>
        <h2 className={heading}>Get more done<br />with an agent</h2>
        <p className="mt-5 max-w-[31rem] text-[1.1rem] leading-[1.75rem] text-[#d3d3d1]">It reads, sorts and writes for you, then reports back in simple words.</p>
        <ul className="mt-7 flex flex-col items-start gap-2 text-[1rem]">
          {['Sort my last 30 emails', 'Find the jobs I applied for', 'Prepare my replies'].map((t) => <li key={t} className="rounded-[0.8rem] border border-[#4b4b4b] bg-[#2b2b2b] px-[0.9rem] py-[0.65rem]">{t}</li>)}
        </ul>
        <div className="mt-8 rounded-[1.2rem] bg-paper p-4 text-ink lg:mt-auto">
          <p className="flex items-center gap-3 text-[1.1rem]"><Icon path={icons.spark} className="size-[1.2rem] text-[#e8621c]" />I have read 20 of 30 emails</p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-well"><div className="h-full w-2/3 rounded-full bg-[#f4732a]" /></div>
          <p className="mt-3 text-[0.9rem] text-mute">2 of them need you today</p>
        </div>
      </div>

      <div id="jobs" className={`flex scroll-mt-28 flex-col bg-[#f0ede0] ${card}`}>
        <h2 className={heading}>Your job search,<br />in one list</h2>
        <p className="mt-5 max-w-[29rem] text-[1.1rem] leading-[1.75rem] text-[#5c5a50]">ARCMAIL finds the jobs you applied for in your emails and keeps each one up to date.</p>
        <div className="mt-8 rounded-[1.2rem] bg-paper p-5 shadow-sheet lg:mt-auto">
          <div className="flex items-start gap-3">
            <Avatar name="Northwind" className="size-11 rounded-[0.75rem] text-[1.1rem]" />
            <div className="min-w-0 flex-1"><p className="text-[1.15rem] leading-6 font-semibold">Frontend Developer</p><p className="text-[1rem] text-mute">Northwind, Berlin</p></div>
            <Tag tone="violet">Interview</Tag>
          </div>
          <ol className="mt-5 grid grid-cols-4 gap-1.5 text-[0.875rem]">
            {stages.map((s, i) => <li key={s}><span className={`mb-1.5 block h-1.5 rounded-full ${i < 3 ? 'bg-violet' : 'bg-well'}`} /><span className={i < 3 ? 'font-medium' : 'text-mute'}>{s}</span></li>)}
          </ol>
          <p className="mt-5 border-t border-line pt-4 text-[1rem] leading-6"><span className="text-mute">Next step:</span> <span className="font-medium">Choose an interview time</span></p>
          <p className="text-[1rem] leading-6"><span className="text-mute">Due:</span> <span className="font-medium">Thursday</span></p>
        </div>
      </div>

      <div className={`grid items-center gap-8 bg-paper lg:col-span-2 lg:grid-cols-[1fr_auto] ${card}`}>
        <div>
          <h2 className={heading}>Every email<br />finds its place</h2>
          <p className="mt-5 max-w-[32rem] text-[1.1rem] leading-[1.9rem] text-mute lg:text-[1.25rem]">Eight groups, sorted by what the email says. If one is wrong, move it with a click.</p>
        </div>
        <ul className="grid grid-cols-4 gap-3 lg:gap-[0.95rem]">
          {categories.map((c) => (
            <li key={c.id} className="text-center text-[0.8rem] text-soft lg:text-[0.9rem]">
              <span className="mx-auto mb-1.5 grid size-16 place-items-center rounded-[1.3rem] border border-line bg-page lg:size-[6rem] lg:rounded-[1.5rem]"><span className="grid size-11 place-items-center rounded-[0.8rem] bg-paper lg:size-[4.2rem]"><Icon path={c.icon} className="size-6 lg:size-8" /></span></span>
              {c.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
