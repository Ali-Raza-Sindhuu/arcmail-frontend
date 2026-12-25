import { useState } from 'react'
import { api } from '../../lib/api.js'
import { weights } from '../../lib/categories.js'
import { count } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import { Icon, icons } from '../ui.jsx'
import CategoryIcon, { iconNames } from './CategoryIcon.jsx'
import Sheet from './Sheet.jsx'
import { primary, quiet } from './parts.jsx'

export const field = 'w-full rounded-[14px] border border-edge bg-paper px-3.5 text-[14px] outline-none transition-colors placeholder:text-mute hover:border-[#8a8a8a] focus:border-ink max-lg:text-base'
const clean = (text) => text.trim().replace(/\s+/g, ' ')

/* Everything about one category. The words in it are the words the AI gets when it sorts. */
export default function CategoryEditor({ group, emails, onClose, onSaved }) {
  const { shelf, saveCategories } = useApp()
  const [id, setId] = useState(group?.id)
  const [main, setMain] = useState({ name: group?.name ?? '', hint: group?.hint ?? '', icon: group?.icon ?? 'tag', weight: group?.weight ?? 'normal' })
  const [parts, setParts] = useState(() => (group?.parts ?? []).map(({ id, name, hint }) => ({ id, name, hint })))
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [removing, setRemoving] = useState(false)
  const others = shelf.mains.filter((g) => g.id !== group?.id)
  const [goal, setGoal] = useState(others[0]?.id)
  const set = (patch) => setMain((now) => ({ ...now, ...patch }))
  const setPart = (at, patch) => setParts((now) => now.map((p, i) => (i === at ? { ...p, ...patch } : p)))

  const run = async (steps, said) => {
    setBusy(true)
    setProblem('')
    const error = await saveCategories(steps, said)
    setBusy(false)
    if (error) return setProblem(error)
    onSaved()
  }

  const save = (e) => {
    e.preventDefault()
    const body = { ...main, name: clean(main.name), hint: clean(main.hint) }
    // A step that worked is not done twice if a later one fails and the user presses Save again.
    let mainId = id
    const steps = [async () => {
      const list = await api(mainId ? `/categories/${mainId}` : '/categories', { method: mainId ? 'PATCH' : 'POST', body })
      mainId ??= list.find((c) => c.name === body.name).id
      setId(mainId)
      return list
    }]
    const kept = parts.filter((p) => clean(p.name))
    for (const old of group?.parts ?? []) if (!kept.some((p) => p.id === old.id)) steps.push(() => api(`/categories/${old.id}`, { method: 'DELETE' }))
    for (const part of kept) {
      const words = { name: clean(part.name), hint: clean(part.hint) }
      const old = group?.parts.find((p) => p.id === part.id)
      if (old && old.name === words.name && old.hint === words.hint) continue
      steps.push(async () => {
        const list = await api(part.id ? `/categories/${part.id}` : '/categories', { method: part.id ? 'PATCH' : 'POST', body: part.id ? words : { ...words, parent_id: mainId } })
        part.id ??= list.find((c) => c.id === mainId).parts.find((p) => p.name === words.name).id
        return list
      })
    }
    run(steps, { title: group ? `${body.name} is saved` : `${body.name} is added` })
  }
  const remove = () => run([() => api(`/categories/${id}${emails ? `?move_to=${goal}` : ''}`, { method: 'DELETE' })], { title: `${group.name} is removed`, message: emails ? `${count(emails, 'email')} moved to ${shelf.byId[goal].name}.` : undefined })

  return (
    <Sheet
      title={group ? `Edit ${group.name}` : 'New category'} onClose={onClose}
      footer={(
        <>
          {problem && <p role="alert" className="w-full text-[14px] leading-5 text-ink">{problem}</p>}
          <button type="submit" form="category" disabled={busy || !clean(main.name)} className={primary}>{busy ? 'Saving' : 'Save'}</button>
        </>
      )}
    >
      <form id="category" onSubmit={save} className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 pt-1 pb-8 text-[14px]">
        <div className="flex items-end gap-3">
          <span className={`grid size-12 shrink-0 place-items-center rounded-[14px] bg-well text-soft`}><CategoryIcon name={main.icon} className="size-6" /></span>
          <label className="min-w-0 flex-1 font-medium">Name<input required maxLength={40} value={main.name} onChange={(e) => set({ name: e.target.value })} placeholder="Travel" className={`mt-1.5 h-12 ${field}`} /></label>
        </div>
        <label className="block font-medium">What belongs here?
          <textarea rows={2} maxLength={200} value={main.hint} onChange={(e) => set({ hint: e.target.value })} placeholder="tickets, hotels, visa letters" className={`mt-1.5 field-sizing-content min-h-[4.5rem] resize-none py-2.5 leading-[22px] ${field}`} />
          <span className="mt-1.5 block text-[13px] leading-[18px] font-normal text-mute">The AI reads these words when it sorts your emails.</span>
        </label>

        <fieldset>
          <legend className="font-medium">How important is it?</legend>
          <div className="mt-2 space-y-1.5">
            {weights.map((w) => (
              <label key={w.id} className="flex cursor-pointer items-center gap-3 rounded-[14px] border border-line px-3.5 py-2.5 transition-colors hover:border-[#8a8a8a] has-checked:border-ink has-checked:bg-page has-focus-visible:outline-2">
                <input type="radio" name="weight" checked={main.weight === w.id} onChange={() => set({ weight: w.id })} className="size-4 accent-ink outline-none" />
                <span><span className="block leading-5 font-medium">{w.name}</span><span className="block text-[13px] leading-[18px] text-mute">{w.note}</span></span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-medium">Icon</legend>
          <div className="mt-2.5 grid grid-cols-[repeat(auto-fill,minmax(2.6rem,1fr))] gap-1">
            {iconNames.map((name) => <button key={name} type="button" aria-label={name} aria-pressed={main.icon === name} onClick={() => set({ icon: name })} className={`grid h-10 place-items-center rounded-[12px] transition-colors ${main.icon === name ? 'bg-ink text-white' : 'text-soft hover:bg-page'}`}><CategoryIcon name={name} className="size-[18px]" /></button>)}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-medium">Subcategories</legend>
          <ul className="mt-2 space-y-2">
            {parts.map((part, i) => (
              <li key={part.id ?? `new${i}`} className="flex items-start gap-1.5">
                <span className="min-w-0 flex-1 overflow-hidden rounded-[14px] border border-edge transition-colors focus-within:border-ink">
                  <input aria-label="Name of the subcategory" maxLength={40} value={part.name} autoFocus={!part.id && !part.name} onChange={(e) => setPart(i, { name: e.target.value })} placeholder="Name" className="block h-10 w-full px-3.5 text-[14px] font-medium outline-none placeholder:font-normal placeholder:text-mute max-lg:text-base" />
                  <input aria-label="What belongs in the subcategory" maxLength={200} value={part.hint} onChange={(e) => setPart(i, { hint: e.target.value })} placeholder="What belongs here?" className="block h-9 w-full border-t border-line px-3.5 text-[14px] text-soft outline-none placeholder:text-mute max-lg:text-base" />
                </span>
                <button type="button" aria-label={`Remove ${part.name || 'subcategory'}`} title="Remove" onClick={() => setParts(parts.filter((_, n) => n !== i))} className="mt-5 grid size-9 shrink-0 place-items-center rounded-full text-mute transition-colors hover:bg-page hover:text-ink"><Icon path={icons.close} className="size-3.5" /></button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setParts([...parts, { name: '', hint: '' }])} className={`${quiet} mt-2.5 !h-9 !text-[13px]`}><Icon path={icons.plus} />Add a subcategory</button>
        </fieldset>

        {group && others.length > 0 && (
          <div className="border-t border-line pt-5">
            {!removing ? <button type="button" onClick={() => setRemoving(true)} className="flex items-center gap-2 font-medium text-ink underline-offset-4 hover:underline"><Icon path={icons.bin} />Remove this category</button> : (
              <div className="rounded-[18px] bg-well p-4 leading-5">
                {emails > 0
                  ? <label className="block">Where should its {count(emails, 'email')} go?<select value={goal} onChange={(e) => setGoal(Number(e.target.value))} className="mt-2 block h-10 w-full cursor-pointer rounded-full border border-edge bg-paper px-3 text-[14px]">{others.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
                  : <p>Remove {group.name}? It has no emails.</p>}
                <div className="mt-3 flex gap-2"><button type="button" disabled={busy} onClick={remove} className={primary}>Remove</button><button type="button" onClick={() => setRemoving(false)} className={quiet}>Keep</button></div>
              </div>
            )}
          </div>
        )}
      </form>
    </Sheet>
  )
}
