import { count } from '../../lib/inbox.js'
import { working } from '../../lib/steps.js'
import { useApp } from '../../lib/store.jsx'
import { Mark } from '../app/Loader.jsx'
import { Open } from '../app/Open.jsx'
import Popover from '../app/Popover.jsx'
import { Progress, card, heading, primary, quiet } from '../app/parts.jsx'
import { Icon, LogoTile, icons } from '../ui.jsx'

/* Before the first reading, and while the agent works. It says in two lines what goes where, because this is where the user agrees to it. */
export function Start() {
  const { user: { gmail }, emails, step, startAgent } = useApp()
  const read = emails.filter((e) => e.read).length
  const waiting = emails.length - read
  const busy = step && !step.step.startsWith('jobs')
  if (!busy && ((read && !waiting) || gmail?.active === false)) return null
  return (
    <section aria-label="The agent" aria-busy={Boolean(busy)} className={`bg-paper ${card}`}>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
        {busy ? <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-ink text-white"><Mark className="size-6" /></span> : <LogoTile className="size-10 rounded-[12px]" />}
        <div role="status" className="min-w-0 flex-1 basis-60">
          <h2 className={heading}>{busy ? working(step, gmail) : read ? `${count(waiting, 'email')} not read yet` : `Read ${count(emails.length, gmail ? 'email' : 'sample email')}`}</h2>
          {busy ? <p className="mt-0.5 text-[13px] leading-[18px] text-mute">Takes 1 to 3 minutes. Keep this page open.</p>
            : !read && gmail && <p className="mt-0.5 max-w-[64ch] text-[13px] leading-[19px] text-pretty text-mute">OpenAI or Groq, the AI services, get the sender, subject and first lines. If an email needs a reply, they get the whole text. Nothing is changed or sent.</p>}
        </div>
        {!busy && <button type="button" disabled={Boolean(step)} onClick={() => startAgent()} className={primary}><Icon path={icons.spark} />{read ? 'Read them' : 'Start'}</button>}
      </div>
      <Progress step={step} label="Emails read" className="mt-4" />
    </section>
  )
}

/* The agent's report in its own words, for people who like to read it. */
export default function Briefing() {
  const { emails, briefing } = useApp()
  const byId = new Map(emails.map((e) => [e.id, e]))
  // Old briefings can speak about emails that are done or gone.
  const points = (briefing?.points ?? []).map((p) => ({ ...p, list: p.ids.map((id) => byId.get(id)).filter(Boolean) })).filter((p) => p.list.length)
  if (!points.length) return null
  return (
    <Popover label="Your briefing" align="right" look={quiet} button={<><Icon path={icons.text} />Briefing</>}>
      {() => (
        <ul className="space-y-0.5">
          {points.map((p) => {
            const done = p.list.every((e) => e.done)
            return <li key={p.text}><Open to={`/inbox?email=${(p.list.find((e) => !e.done) ?? p.list[0]).id}`} className={`block rounded-[12px] px-3 py-2 text-[14px] leading-5 transition-colors hover:bg-page ${done ? 'text-mute line-through' : ''}`}>{p.text}</Open></li>
          })}
        </ul>
      )}
    </Popover>
  )
}
