import { linesOf, tellStep } from '../../lib/chat.js'
import { useSources } from '../../lib/sources.js'
import Avatar from '../app/Avatar.jsx'
import { Open } from '../app/Open.jsx'
import { Icon, icons } from '../ui.jsx'

const Go = ({ source, children, ...rest }) => (source.to ? <Open to={source.to} {...rest}>{children}</Open> : <a href={source.href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>)

export function SourceRow({ source, text }) {
  return (
    <Go source={source} className="group flex items-center gap-3 rounded-[14px] bg-page py-2 pr-3 pl-2 text-[14px] leading-5 transition-colors hover:bg-well">
      <Avatar name={source.name} className="size-7 rounded-[8px] text-[12px]" />
      <span className="min-w-0 flex-1">{text ?? <><span className="font-medium">{source.name}</span><span className="block truncate text-[13px] text-mute">{source.about}</span></>}</span>
      <Icon path={source.to ? icons.next : icons.open} className="size-4 text-mute transition-transform group-hover:translate-x-0.5" />
    </Go>
  )
}

/* One question with everything that came of it. */
export default function Answer({ turn, children }) {
  const find = useSources(turn.cards)
  const lines = turn.answer ? linesOf(turn.answer) : []
  // A point about one email is a button to it. Everything else that was named stands below the text.
  const isRow = (line) => line.item && line.keys.length === 1 && find(line.keys[0])
  const named = [...new Set(lines.filter((l) => !isRow(l)).flatMap((l) => l.keys))].map(find).filter(Boolean).slice(0, 6)
  const reply = turn.steps.find((s) => s.reply)
  // Once there is an answer, only what changed or went wrong is worth a line.
  const steps = turn.answer ? turn.steps.filter((s) => s.failed || s.changed || s.refused) : turn.steps
  return (
    <li className="space-y-3">
      <p className="ml-auto w-fit max-w-[85%] rounded-[16px] rounded-br-[6px] bg-well px-3.5 py-2 text-[14px] leading-[21px] break-words whitespace-pre-line">{turn.question}</p>
      <div className="space-y-2.5">
        {steps.length > 0 && (
          <ul aria-label="What I did" className="space-y-1 text-[13px] leading-[18px] text-mute">
            {steps.map((s, i) => <li key={i} className="flex items-start gap-2"><Icon path={s.failed ? icons.alert : { write_reply: icons.pen, read_email: icons.mail, find_jobs: icons.jobs }[s.tool] ?? (s.changed || s.refused ? icons.list : icons.search)} className="mt-0.5 size-3.5" /><span className="min-w-0 break-words">{tellStep(s)}</span></li>)}
          </ul>
        )}
        {lines.map((line, i) => {
          const source = isRow(line)
          if (source) return <SourceRow key={i} source={source} text={line.text} />
          return line.item ? <p key={i} className="flex gap-2.5 text-[14px] leading-[21px]"><span aria-hidden="true" className="mt-[8.5px] size-[5px] shrink-0 rounded-full bg-[#8a8a8a]" /><span className="min-w-0 break-words">{line.text}</span></p>
            : <p key={i} className="text-[14px] leading-[21px] text-pretty break-words">{line.text}</p>
        })}
        {named.length > 0 && !reply && <ul className="space-y-1.5">{named.map((s) => <li key={s.key}><SourceRow source={s} /></li>)}</ul>}
        {reply && <Open to={`/inbox?email=${reply.reply}`} className="inline-flex h-9 items-center gap-2 rounded-full border border-edge px-3.5 text-[13px] font-medium transition-colors hover:border-ink"><Icon path={icons.pen} className="size-3.5" />Look at the reply</Open>}
        {children}
      </div>
    </li>
  )
}
