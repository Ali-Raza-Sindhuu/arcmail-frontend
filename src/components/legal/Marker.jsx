import { useRef } from 'react'
import { useAutoplay } from '../motion.jsx'
import { GmailMark, Icon, LogoTile, icons } from '../ui.jsx'
import Choice from '../Choice.jsx'

const TIME = 5200
const stages = [
  ['Gmail has', <GmailMark key="g" className="h-3 w-4" />],
  ['The AI gets', <Icon key="a" path={icons.spark} className="size-[1.1rem]" />],
  ['I keep', <LogoTile key="k" className="size-[1.1rem] rounded-[0.3rem]" />],
]
/* A line is [name, text, does the AI get it, is it kept]. */
const emails = {
  normal: {
    lines: [
      ['From', 'Nadia Rahman', true, true],
      ['Date', 'Today, 9:41', true, true],
      ['Subject', 'Client demo moved to tomorrow', true, true],
      ['First lines', 'Hi all, the client asked to move the demo to tomorrow at 3\u00a0PM. Please bring your slides with you.', true, true],
      ['The rest', 'I will add the new numbers. By the way, the door code for the office is 4471 now. My back is better, thank you for asking!', false, false],
      ['Attachment', 'floor-plan.pdf', false, false],
    ],
    note: 'Work. Bring your slides tomorrow at 3\u00a0PM.',
    says: [
      'The whole email is in your Gmail, and it stays there. I change nothing.',
      'To sort it, the AI gets who wrote, when, the subject and the first lines.',
      'I save the same lines and my note. The AI gets the rest only for a reply or a question of yours.',
    ],
  },
  job: {
    lines: [
      ['From', 'Lena Fischer', true, true],
      ['Date', 'Today, 11:20', true, true],
      ['Subject', 'Interview invitation', true, true],
      ['First lines', 'Hello Ada, thank you for applying at Northwind as a Product Designer. We would like to meet you.', true, true],
      ['The rest', 'Please pick a time by Friday. The call takes 45 minutes. The salary range is 58,000 to 66,000 euros a year.', true, false],
      ['Attachment', 'your-cv.pdf', false, false],
    ],
    note: 'Northwind, Product Designer. Pick a time by Friday.',
    says: [
      'A job email hides its details in the text. So it works a little differently.',
      'The AI also gets the text, up to 3,000 characters. Attachments stay closed.',
      'I save the same lines and my note about the job. Not the rest.',
    ],
  },
}
const kinds = Object.keys(emails)
const all = Object.values(emails)

/* All texts that take turns in one place, so the card never changes its height and pushes the page around. */
const Stack = ({ texts, at, look = () => '' }) => (
  <span className="grid">
    {texts.map((text, i) => <span key={i} className={`[grid-area:1/1] ${i === at ? '' : 'invisible'}`}><span className={look(i)}>{text}</span></span>)}
  </span>
)

/* One email, and what is left of it at every place it goes. The rest is covered with a black marker. */
export default function Marker() {
  const area = useRef(null)
  const { turn, running, go, wait } = useAutoplay(area, TIME)
  const at = turn % stages.length
  const kind = Math.floor(turn / stages.length) % kinds.length
  return (
    <figure ref={area} {...wait} aria-label="Follow one email" className="rounded-[1.9rem] bg-paper p-3 shadow-sheet lg:p-[1.1rem]">
      <div className="flex flex-wrap items-center justify-between gap-2 pl-2.5">
        <figcaption className="text-[1.15rem] font-medium tracking-[-0.02em]">Follow one email</figcaption>
        <Choice label="Kind of email" options={[['normal', 'Any email'], ['job', 'Job email']]} value={kinds[kind]} onPick={(k) => go(kinds.indexOf(k) * stages.length + at)} />
      </div>

      <ol className="mt-3 grid grid-cols-3 gap-1.5">
        {stages.map(([name, mark], i) => (
          <li key={name}>
            <button type="button" aria-pressed={at === i} onClick={() => go(kind * stages.length + i)} className={`relative flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-[0.9rem] text-[max(0.95rem,13px)] font-medium transition-colors duration-300 lg:h-[2.9rem] ${at === i ? 'bg-well text-ink' : 'text-mute hover:text-ink'}`}>
              <span className="max-sm:hidden">{mark}</span>{name}
              {at === i && running && <span key={turn} aria-hidden="true" style={{ animationDuration: `${TIME}ms` }} className="animate-fill absolute inset-x-4 bottom-0 h-[2px] origin-left rounded-full bg-ink" />}
            </button>
          </li>
        ))}
      </ol>

      <dl className="mt-3 rounded-[1.3rem] border border-line px-4 py-2 text-[max(0.95rem,13px)] leading-[1.45rem] lg:px-5">
        {all[kind].lines.map(([name, , sent, kept], i) => {
          const hidden = at === 1 ? !sent : at === 2 && !kept
          return (
            <div key={name} className="grid grid-cols-[max(5.2rem,74px)_minmax(0,1fr)] gap-x-3 border-b border-line py-2">
              <dt className="text-mute">{name}</dt>
              {/* Ink on ink: the marker runs along the lines of the text and covers it. */}
              <dd>
                <div aria-hidden={hidden}>
                  <Stack
                    texts={all.map((email) => email.lines[i][1])}
                    at={kind}
                    look={() => `rounded-[0.2rem] bg-[linear-gradient(var(--color-ink),var(--color-ink))] bg-no-repeat transition-[background-size] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${hidden ? 'bg-[length:100%_100%] select-none' : 'bg-[length:0%_100%]'}`}
                  />
                </div>
                {hidden && <span className="sr-only">Hidden</span>}
              </dd>
            </div>
          )
        })}
        <div className="grid grid-cols-[max(5.2rem,74px)_minmax(0,1fr)] gap-x-3 py-2">
          <dt className="text-mute">My note</dt>
          <dd>
            <Stack
              texts={[...all.map((email) => email.note), 'None yet']}
              at={at === 2 ? kind : 2}
              look={(i) => (i === 2 ? 'text-mute' : `block font-medium text-green transition-[opacity,transform] duration-500 motion-reduce:transition-none ${at === 2 ? 'delay-300' : 'translate-y-2 opacity-0'}`)}
            />
          </dd>
        </div>
      </dl>

      <p className="mt-3 px-2.5 pb-1 text-[max(1.05rem,13px)] leading-[1.6rem] text-soft"><Stack texts={all.flatMap((email) => email.says)} at={kind * stages.length + at} /></p>
    </figure>
  )
}
