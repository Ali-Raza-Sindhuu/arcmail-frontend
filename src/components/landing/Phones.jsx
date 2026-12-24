import { Avatar, Icon, icons } from '../ui.jsx'
import { Pill, Tag, title, wrap } from './parts.jsx'

function Row({ name, text, side, tone }) {
  return (
    <li className="flex items-center gap-2.5 border-b border-line py-[0.7rem] text-[0.875rem] leading-[1.25rem]">
      <Avatar name={name} className="size-8 rounded-full text-[0.85rem]" />
      <span className="min-w-0 flex-1"><span className="flex justify-between gap-2"><span className="truncate font-semibold">{name}</span>{side && <span className={`shrink-0 text-[0.8rem] ${tone ?? 'text-mute'}`}>{side}</span>}</span><span className="block truncate text-mute">{text}</span></span>
    </li>
  )
}

const list = (head, rows) => <><p className="text-[1.15rem] font-semibold">{head}</p><ul className="mt-1.5">{rows.map((r) => <Row key={r[0] + r[1]} name={r[0]} text={r[1]} side={r[2]} tone={r[3]} />)}</ul></>

const phones = [
  ['Your list for today, on the way', list('To do', [['Nadia Rahman', 'Send Nadia your slides', 'Today', 'text-red'], ['Lena Fischer', 'Choose an interview time', 'Thu'], ['Omar Siddiq', 'Check the invoice hours', ''], ['City Bank', 'Pay the card bill', 'Wed'], ['Prof. Weber', 'Hand in the report', 'Fri'], ['Housing Office', 'Sign the new contract', '30 Dec']])],
  ['Replies ready to check and copy', <>
    <div className="flex items-center gap-2 whitespace-nowrap"><p className="text-[1rem] font-semibold tracking-[-0.02em]">Check the invoice</p><Tag tone="amber" className="!px-1.5 !text-[0.7rem]">Important</Tag></div>
    <div className="mt-3 flex gap-2.5 text-[0.875rem] leading-[1.3rem]"><Avatar name="Omar" className="size-8 rounded-full text-[0.85rem]" /><p><span className="font-semibold">Omar Siddiq</span><br /><span className="text-soft">Could you check the hours before I send it out?</span></p></div>
    <div className="mt-16 rounded-[0.9rem] border border-line p-3 text-[0.875rem] leading-[1.3rem] shadow-float"><Tag className="!text-[0.75rem]"><Icon path={icons.spark} className="size-3" />Draft ready</Tag><p className="mt-2">Hi Omar, thanks. I will check the hours and write to you as soon as I am done.</p><span className="mt-3 ml-auto grid size-9 place-items-center rounded-[0.6rem] bg-ink text-white"><Icon path={icons.copy} /></span></div>
  </>],
  ['Every job you applied for, with its stage', list('Jobs', [['Northwind', 'Frontend Developer', 'Interview', 'text-violet'], ['Harbor Analytics', 'Data Visualization', 'In review', 'text-amber'], ['Pixelmint', 'UI Developer', 'Offer', 'text-green'], ['Cedar Health', 'Junior Engineer', 'Applied'], ['Brightlane', 'React Developer', 'Closed', 'text-red'], ['Oakline', 'Web Developer', 'Applied']])],
  ['Emails already sorted by what they are', list('Inbox', [['Work', 'Client demo, invoice, plan', '7'], ['University', 'Report, exam dates', '4'], ['Jobs', 'Interview, two answers', '3'], ['Bank', 'Card bill, statement', '2'], ['Newsletters', 'Nothing to do here', '6'], ['Promotions', 'Nothing to do here', '5']])],
]

export default function Phones() {
  return (
    <section className={`${wrap} pt-28 text-center lg:pt-[9rem]`}>
      <h2 className={title}>Take ARCMAIL<br />with you</h2>
      <ul className="mt-12 grid gap-[1.6rem] sm:grid-cols-2 lg:mt-[4.2rem] lg:grid-cols-4">
        {phones.map(([text, screen], i) => (
          <li key={i} className="relative flex h-[36rem] flex-col overflow-hidden rounded-[1.9rem] bg-linear-to-b from-well from-60% via-[#f7cfae] via-85% to-[#f2b5d3] lg:h-[41.2rem]">
            <h3 className="mx-auto max-w-[15.5rem] pt-7 text-[1.6rem] leading-[1.9rem] font-medium tracking-[-0.03em] lg:max-w-[90%] lg:text-[1.65rem]">{text}</h3>
            <div aria-hidden="true" className="absolute top-[11.5rem] left-1/2 h-[34rem] w-[16.8rem] -translate-x-1/2 rounded-[2.9rem] border-[0.55rem] border-ink bg-paper px-3.5 pt-14 text-left lg:top-[13.1rem] lg:w-[93%]">
              <span className="absolute top-3 left-1/2 h-6 w-[5.5rem] -translate-x-1/2 rounded-full bg-ink" /><span className="absolute top-3.5 left-6 text-[0.8rem] font-semibold">9:41</span>
              {screen}
            </div>
          </li>
        ))}
      </ul>
      <Pill to="/signup" className="mt-12 lg:mt-[3.2rem]">Open ARCMAIL</Pill>
      <p className="mt-4 text-[0.95rem] text-mute">It runs in your phone's browser. There is no app to install.</p>
    </section>
  )
}
