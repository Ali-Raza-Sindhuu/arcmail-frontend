import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { useSearchParams } from 'react-router-dom'
import { notify } from '../components/Toaster.jsx'
import Loader from '../components/app/Loader.jsx'
import { Nothing, Window, card, cells, heading, quiet } from '../components/app/parts.jsx'
import Ideas from '../components/rules/Ideas.jsx'
import RuleRow from '../components/rules/RuleRow.jsx'
import RuleSheet from '../components/rules/RuleSheet.jsx'
import Wish from '../components/rules/Wish.jsx'
import Tabs from '../components/settings/Tabs.jsx'
import { api } from '../lib/api.js'
import { count } from '../lib/inbox.js'
import { blank } from '../lib/rules.js'
import { useApp } from '../lib/store.jsx'
import { Icon, icons } from '../components/ui.jsx'

/* What the agent does by itself, because the user has said so once. */
export default function Rules() {
  const { emails, runs, loadEmails, startAgent } = useApp()
  const [params, setParams] = useSearchParams()
  // { rules, ideas }, as the server said it last.
  const [data, setData] = useState(null)
  const [problem, setProblem] = useState('')
  // The rule in the editor. It has no number until it is saved.
  const [draft, setDraft] = useState(null)
  const alive = useRef(true)
  useEffect(() => { document.title = 'Rules | ARCMAIL' }, [])
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  const load = useCallback(async () => {
    try {
      const fresh = await api('/rules')
      if (alive.current) { setData(fresh); setProblem('') }
    } catch (error) {
      if (alive.current) setProblem(error.message)
    }
  }, [])
  // After every run the rules have done something new.
  useEffect(() => { load() }, [load, runs])

  // From an email: "make a rule for emails like this".
  const like = emails.find((e) => e.id === Number(params.get('like')))
  useEffect(() => {
    if (!like) return
    setDraft({ ...blank, name: `Emails from ${like.sender}`.slice(0, 80), conditions: { ...blank.conditions, senders: [(like.address ?? like.sender).slice(0, 80)] } })
    setParams({}, { replace: true })
  }, [like, setParams])

  /* Every change answers with the whole list, and it may have changed emails. */
  const change = async (path, method, body, title) => {
    try {
      const fresh = await api(path, { method, body })
      if (alive.current) setData(fresh)
      await loadEmails()
      return fresh
    } catch (error) {
      notify({ variant: 'error', title, message: error.message })
    }
  }
  const remove = async (rule, takeBack) => {
    const done = await change(`/rules/${rule.id}?take_back=${takeBack}`, 'DELETE', undefined, 'The rule was not removed')
    if (done) notify({ variant: 'success', title: 'The rule is removed', message: !rule.hits ? rule.name : takeBack ? `I undid what it did with ${count(rule.hits, 'email')}.` : 'The emails it has changed stay as they are.' })
  }
  const save = async ({ id, ...body }) => {
    let fresh
    try {
      fresh = await api(id ? `/rules/${id}` : '/rules', { method: id ? 'PATCH' : 'POST', body })
    } catch (error) {
      return error.message
    }
    setData(fresh)
    setDraft(null)
    await loadEmails()
    const rule = id ? fresh.rules.find((r) => r.id === id) : fresh.rules.at(-1)
    const handled = body.use_on?.length ? rule.hits : 0
    notify({
      variant: 'success', title: id ? 'The rule is saved' : 'The rule is on', message: handled ? `It has already handled ${count(handled, 'email')}.` : 'It works from the next email on.',
      action: handled && body.actions.reply ? { label: 'Write the replies', onClick: () => startAgent() } : id ? undefined : { label: 'Undo', onClick: () => remove(rule, true) },
    })
  }
  const ask = async (words) => {
    try {
      const made = await api('/rules/read', { method: 'POST', body: { words } })
      if (alive.current) setDraft({ ...made, words, made: true })
    } catch (error) {
      return error.message
    }
  }

  const rules = data?.rules ?? []
  return (
    <Window name="Settings" note={problem} views={<Tabs at="rules" />} action={problem && <button type="button" onClick={load} className={quiet}>Try again</button>}>
      {!data && !problem && <Loader className="min-h-80" />}
      {data && (
        <div className={cells}>
          <div className={`${cells} ${data.ideas.length ? '@4xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]' : ''}`}>
            <Wish onAsk={ask} onByHand={() => setDraft(blank)} />
            {data.ideas.length > 0 && <Ideas ideas={data.ideas} onTake={(idea) => setDraft({ ...blank, made: true, name: idea.name, conditions: { ...blank.conditions, ...idea.conditions }, actions: { ...blank.actions, ...idea.actions } })} onDrop={(idea) => change('/rules/unwanted', 'POST', { key: idea.key }, 'That did not work')} />}
          </div>
          <section className={card}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 className={heading}>Your rules</h2>
              {rules.length > 1 && <p className="text-[13px] text-mute">The upper one counts more</p>}
            </div>
            <ul className="mt-2 divide-y divide-line empty:hidden">
              <AnimatePresence initial={false} mode="popLayout">
                {rules.map((rule, i) => (
                  <RuleRow
                    key={rule.id} rule={rule} first={i === 0} onEdit={() => setDraft(rule)} onRemove={(takeBack) => remove(rule, takeBack)}
                    onUp={() => change(`/rules/${rule.id}`, 'PATCH', { up: true }, 'It was not moved')} onSwitch={(on) => change(`/rules/${rule.id}`, 'PATCH', { active: on }, 'That did not work')}
                  />
                ))}
              </AnimatePresence>
            </ul>
            {!rules.length && <Nothing className="!py-10">No rules yet</Nothing>}
            <p className="mt-4 flex items-center gap-2 text-[13px] leading-[19px] text-mute"><Icon path={icons.lock} className="size-4" />A rule never sends or deletes an email.</p>
          </section>
        </div>
      )}
      {draft && <RuleSheet rule={draft} onClose={() => setDraft(null)} onSave={save} />}
    </Window>
  )
}
