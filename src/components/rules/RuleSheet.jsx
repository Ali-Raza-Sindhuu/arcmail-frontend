import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { api } from '../../lib/api.js'
import { count } from '../../lib/inbox.js'
import { actions, blank, conditions, filled, isEmpty, isSet, nameFor, partsOf } from '../../lib/rules.js'
import { useApp } from '../../lib/store.jsx'
import Choice from '../Choice.jsx'
import { field } from '../app/CategoryEditor.jsx'
import Sheet from '../app/Sheet.jsx'
import { Switch, primary, quiet } from '../app/parts.jsx'
import { Words } from '../jobs/ProfileForm.jsx'
import { ease } from '../motion.jsx'
import Avatar from '../app/Avatar.jsx'
import { Icon, icons } from '../ui.jsx'
import Track, { Line } from './Track.jsx'

const FEW = 4
const long = `field-sizing-content min-h-11 resize-none py-2.5 !text-[14px] leading-[21px] max-lg:!text-base ${field}`

function CategorySelect({ value, onChange, label }) {
  const { shelf } = useApp()
  return (
    <select aria-label={label} value={shelf.byId[value] ? value : ''} onChange={(e) => onChange(Number(e.target.value))} className={`h-11 cursor-pointer text-ink !text-[14px] max-lg:!text-base ${field}`}>
      <option value="" disabled>Choose a category</option>
      {shelf.mains.map((main) => (
        <optgroup key={main.id} label={main.name}>
          <option value={main.id}>{main.name}{main.parts.length ? ', all of it' : ''}</option>
          {main.parts.map((part) => <option key={part.id} value={part.id}>{part.path}</option>)}
        </optgroup>
      ))}
    </select>
  )
}

/* What stands below the name of a condition or an action. Some need no more words. */
const controls = {
  when: {
    senders: ({ value, set }) => <Words label="Names or addresses" hideLabel values={value} most={10} longest={80} onChange={set} placeholder="Nadia Rahman, uni.example" />,
    words: ({ value, set }) => <Words label="Words" hideLabel values={value} most={10} longest={80} onChange={set} placeholder="invoice, exam" />,
    category_id: ({ value, set }) => <CategorySelect label="Category of the email" value={value} onChange={set} />,
    level: ({ value, set }) => <Choice label="At least" ground="bg-well" options={[['Medium', 'Medium'], ['High', 'High'], ['Critical', 'Critical']]} value={value} onPick={set} />,
    about: ({ value, set }) => <textarea rows={1} maxLength={200} aria-label="What must be true" value={value ?? ''} onChange={(e) => set(e.target.value.replace(/\n/g, ' '))} placeholder="asks me for money" className={long} />,
  },
  then: {
    category_id: ({ value, set }) => <CategorySelect label="New category" value={value} onChange={set} />,
    priority: ({ value, set }) => <Choice label="Priority" ground="bg-well" options={[['up', 'Comes first'], ['down', 'Can wait']]} value={value} onPick={set} />,
    todo: ({ value, set }) => <input maxLength={200} aria-label="The task" value={value ?? ''} onChange={(e) => set(e.target.value)} placeholder="Pay the rent" className={`h-11 text-ink !text-[14px] max-lg:!text-base ${field}`} />,
    reply: ({ value, set }) => <textarea rows={1} maxLength={200} aria-label="What the reply should say" value={value ?? ''} onChange={(e) => set(e.target.value.replace(/\n/g, ' '))} placeholder="Say that I am away until Monday" className={`text-ink ${long}`} />,
  },
}
const notes = {
  about: 'An AI reads each email and decides if this is true.',
  done: 'It leaves your lists here. In Gmail nothing changes.',
  reply: 'I write it, and it waits for your OK like every other one.',
  notify: 'In your browser, while ARCMAIL is open.',
}

/* One half of a rule: what must be true, or what happens then. */
function Half({ side, kinds, values, shown, onChange, onShow }) {
  const dark = side === 'then'
  const open = shown.map((id) => kinds.find((k) => k.id === id))
  const free = kinds.filter((k) => !shown.includes(k.id) && !k.not?.some((id) => shown.includes(id)))
  const hide = (id) => { onChange({ ...values, [id]: blank[dark ? 'actions' : 'conditions'][id] }); onShow(shown.filter((x) => x !== id)) }
  return (
    <fieldset className={`rounded-[16px] p-3.5 ${dark ? 'bg-paper ring-1 ring-ink' : 'bg-page'}`}>
      <legend className="sr-only">{dark ? 'What happens then' : 'Which emails'}</legend>
      <p aria-hidden="true" className="text-[14px] leading-5">{dark ? 'then I do this' : 'When an email fits all of this'}</p>
      <ul className="mt-2.5 space-y-2.5 empty:hidden">
        <AnimatePresence initial={false}>
          {open.map((kind) => {
            const Control = controls[side][kind.id]
            return (
              <motion.li key={kind.id} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.25, ease }}>
                <div className="flex min-h-8 items-center gap-2.5">
                  <Icon path={icons[kind.icon]} className={"size-4 text-soft"} /><span className="font-medium">{kind.name}</span>
                  <button type="button" aria-label={`Remove: ${kind.name}`} title="Remove" onClick={() => hide(kind.id)} className={`ml-auto grid size-8 shrink-0 place-items-center rounded-full transition-colors text-mute hover:bg-well hover:text-ink`}><Icon path={icons.close} className="size-3.5" /></button>
                </div>
                {Control && <div className="mt-1"><Control value={values[kind.id]} set={(value) => onChange({ ...values, [kind.id]: value })} /></div>}
                {notes[kind.id] && <p className="mt-1 text-[13px] leading-[18px] text-mute">{notes[kind.id]}</p>}
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
      {free.length > 0 && (
        <div className="mt-3.5 flex flex-wrap gap-1.5 text-[13px]">
          {free.map((kind) => <button key={kind.id} type="button" onClick={() => { onChange({ ...values, [kind.id]: kind.start }); onShow([...shown, kind.id]) }} className={`flex h-8 items-center gap-1.5 rounded-[9px] border border-dashed px-2.5 font-medium transition-colors border-[#a8a8a8] hover:border-ink`}><Icon path={icons.plus} className="size-3" />{kind.name}</button>)}
        </div>
      )}
    </fieldset>
  )
}

/* Which of the emails that are here now fit. The user sees it before anything happens. `offer` lets them use the rule on these at once, and `undo` says that an older version has worked before. */
function Trial({ state, trial, byAi, onAsk, on, onSwitch, offer, undo }) {
  const { emails } = useApp()
  const [all, setAll] = useState(false)
  if (state === 'empty') return null
  if (state === 'ask') {
    return (
      <div className="rounded-[16px] border border-dashed border-edge p-4">
        <p className="text-[14px] leading-5 text-soft">For this rule, an AI has to read your emails.</p>
        <button type="button" onClick={onAsk} className={`mt-3 ${quiet} !h-9 !text-[13px]`}><Icon path={icons.spark} />Show me which ones fit</button>
      </div>
    )
  }
  if (state === 'busy') return <p role="status" className="flex items-center gap-2.5 rounded-[16px] border border-line p-4 text-[14px] leading-5 text-soft"><span className="size-2 animate-pulse rounded-full bg-ink" />{byAi ? 'The AI is reading your emails for this rule' : 'I look which emails fit'}</p>
  if (trial.problem) return <p role="alert" className="rounded-[16px] bg-well p-4 text-[14px] leading-5 text-ink">{trial.problem} <button type="button" onClick={onAsk} className="font-medium underline underline-offset-4">Try again</button></p>
  const found = trial.emails.map((id) => emails.find((e) => e.id === id)).filter(Boolean)
  const these = found.length === 1 ? 'this email' : `these ${found.length} emails`
  return (
    <section aria-label="Emails that fit" className="rounded-[16px] border border-line p-4">
      <p role="status" className="font-medium">{found.length ? `${found.length} of your ${count(trial.looked_at, 'email')} ${found.length === 1 ? 'fits' : 'fit'}` : `None of your ${count(trial.looked_at, 'email')} fits yet`}</p>
      {!found.length && <p className="mt-0.5 text-[13px] leading-[18px] text-mute">The rule waits for new ones.</p>}
      {trial.left_out > 0 && <p className="mt-0.5 text-[13px] leading-[18px] text-mute">I did not look at {count(trial.left_out, 'older email')}, to save the free AI plan.</p>}
      <ul className="mt-3 space-y-2.5 empty:hidden">
        {(all ? found : found.slice(0, FEW)).map((e) => (
          <li key={e.id} className="flex items-center gap-2.5">
            <Avatar name={e.sender} className="size-8 rounded-[9px] text-[13px]" />
            <span className="min-w-0"><span className="block truncate text-[14px] leading-[18px] font-medium">{e.subject}</span><span className="block truncate text-[13px] leading-[18px] text-mute">{e.sender}, {e.time}</span></span>
          </li>
        ))}
      </ul>
      {found.length > FEW && <button type="button" onClick={() => setAll(!all)} className="mt-2.5 text-[13px] font-medium underline underline-offset-4">{all ? 'Show fewer' : `Show ${found.length - FEW} more`}</button>}
      {offer && (found.length > 0 || undo) && (
        <div className="mt-4 border-t border-line pt-3.5">
          <Switch on={on} onChange={onSwitch}><span className="leading-5">{!undo ? `Use it on ${these} now, too` : found.length ? `Use the new version on ${these}, and undo what the old one did` : 'Undo what the old version did'}</span></Switch>
        </div>
      )}
    </section>
  )
}

/* Makes or changes a rule. If the agent has made it (from the user's words, or from what they do), it is shown first, and the form opens only on request.
   `onSave` answers with what went wrong, if something did. */
export default function RuleSheet({ rule, onClose, onSave }) {
  const { emails, shelf } = useApp()
  const isNew = !rule.id
  const [editing, setEditing] = useState(!rule.made)
  const [name, setName] = useState(rule.name)
  const [when, setWhen] = useState({ ...blank.conditions, ...rule.conditions })
  const [then, setThen] = useState({ ...blank.actions, ...rule.actions })
  const start = (kinds, values) => partsOf(kinds, values, shelf).map((p) => p.id)
  const [shownWhen, setShownWhen] = useState(() => start(conditions, when))
  const [shownThen, setShownThen] = useState(() => start(actions, then))
  const [trial, setTrial] = useState(null)
  // An AI may look at once if the user has just asked for a rule. After a change they decide.
  const [mayAsk, setMayAsk] = useState(isNew && Boolean(rule.words))
  // Null as long as the user has not touched the switch.
  const [useNow, setUseNow] = useState(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  const cond = filled(blank.conditions, { ...when, senders: when.senders.filter((s) => s.length > 1), words: when.words.filter((w) => w.length > 1) })
  const act = filled(blank.actions, then)
  const key = JSON.stringify(cond)
  const latest = useRef(key)
  latest.current = key
  const tooShort = [cond.about, act.todo, act.reply].some((text) => text && text.length < 3)
  const state = isEmpty(cond) || tooShort ? 'empty' : trial?.key === key ? 'done' : cond.about && !mayAsk ? 'ask' : 'busy'

  const look = async () => {
    const found = await api('/rules/try', { method: 'POST', body: { conditions: JSON.parse(key) } }).catch((error) => ({ problem: error.message }))
    if (latest.current === key) { setTrial({ key, ...found }); setMayAsk(false) }
  }
  useEffect(() => {
    if (state !== 'busy') return
    const timer = setTimeout(look, 350)
    return () => clearTimeout(timer)
  }, [key, state])

  const same = (empty, now, before) => JSON.stringify(now) === JSON.stringify(filled(empty, { ...empty, ...before }))
  const changed = !isNew && !(same(blank.conditions, cond, rule.conditions) && same(blank.actions, act, rule.actions))
  const tried = state === 'done' && !trial.problem
  const hasNew = tried && trial.emails.some((id) => !emails.find((e) => e.id === id)?.rules.some((mark) => mark.id === rule.id))
  const on = useNow ?? (isNew || changed)

  // What the user still has to do before the rule can work.
  const open = [...conditions.filter((k) => shownWhen.includes(k.id) && !isSet(cond[k.id])), ...actions.filter((k) => shownThen.includes(k.id) && !isSet(act[k.id]))][0]
  const missing = open ? `Fill in "${open.name}", or remove it.` : isEmpty(cond) ? 'Tell me which emails the rule is for.' : isEmpty(act) ? 'Tell me what I should do then.' : tooShort ? 'Say it in a few more words.' : ''

  // What was missing may be there now.
  useEffect(() => setProblem(''), [when, then, shownWhen, shownThen])

  const auto = nameFor([...partsOf(conditions, cond, shelf), ...partsOf(actions, act, shelf)])
  const save = async (e) => {
    e.preventDefault()
    setProblem(missing)
    if (missing) return
    setBusy(true)
    const error = await onSave({
      ...(isNew ? { words: rule.words } : { id: rule.id }), name: name.trim().replace(/\s+/g, ' ') || auto, conditions: cond, actions: act,
      ...(on && tried && (isNew || changed || hasNew) ? { use_on: trial.emails } : isNew ? { use_on: [] } : {}),
    })
    setBusy(false)
    if (error) setProblem(error)
  }

  return (
    <Sheet
      title={isNew ? 'New rule' : 'Edit the rule'} onClose={onClose}
      footer={(
        <>
          {problem && <p role="alert" className="w-full text-[14px] leading-5 text-ink">{problem}</p>}
          {!editing && <button type="button" onClick={() => setEditing(true)} className={quiet}><Icon path={icons.pen} />Change it</button>}
          <button type="submit" form="rule" disabled={busy} className={primary}>{busy ? 'Saving' : isNew ? 'Turn it on' : 'Save'}</button>
        </>
      )}
    >
      <form id="rule" onSubmit={save} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 pt-1 pb-8 text-[14px]">
        {rule.words && <p className="rounded-[16px] bg-page p-3.5 leading-[21px] text-soft"><span className="font-medium text-ink">You said: </span>{rule.words}</p>}
        {rule.cannot && <p role="note" className="flex gap-2.5 rounded-[16px] bg-well p-4 leading-[21px] text-ink"><Icon path={icons.alert} className="mt-0.5 size-4" /><span>{rule.cannot} This is what I can do instead.</span></p>}
        {!editing && (
          <section aria-label="The rule" className="rounded-[16px] bg-page p-4">
            <h3 className="mb-3 text-[15px] leading-6 font-normal tracking-[-0.02em]">{name || auto}</h3>
            <Track down rule={{ conditions: cond, actions: act }} />
          </section>
        )}
        {editing && <label className="block font-medium">Name<input maxLength={80} value={name} onChange={(e) => setName(e.target.value)} placeholder={auto || 'Library first'} className={`mt-1.5 h-11 font-normal ${field}`} /></label>}
        {editing && <div>
          <Half side="when" kinds={conditions} values={when} shown={shownWhen} onChange={setWhen} onShow={setShownWhen} />
          <Line down className="mx-auto" />
          <Half side="then" kinds={actions} values={then} shown={shownThen} onChange={setThen} onShow={setShownThen} />
        </div>}
        <Trial state={state} trial={trial} byAi={Boolean(cond.about)} onAsk={() => { setTrial(null); setMayAsk(true) }} on={on} onSwitch={setUseNow} offer={isNew || changed || hasNew} undo={changed && rule.hits > 0} />
      </form>
    </Sheet>
  )
}
