import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { api } from '../../lib/api.js'
import { count } from '../../lib/inbox.js'
import { tones } from '../../lib/replies.js'
import { useApp } from '../../lib/store.jsx'
import { useDraft } from '../../lib/useDraft.js'
import Choice from '../Choice.jsx'
import { field } from '../app/CategoryEditor.jsx'
import { primary, quiet } from '../app/parts.jsx'
import { ease } from '../motion.jsx'
import Avatar from '../app/Avatar.jsx'
import { Icon, icons } from '../ui.jsx'
import { Part, Toggle, text, useSaving } from './parts.jsx'

const MOST = 8
/* The same answer in the three tones. The AI gets the same description of each tone, but writes its own words. */
const letters = {
  friendly: ['Hi Nadia,', 'Sure, you get the slides tomorrow morning. Tell me if you need anything else for Friday.', 'Best,'],
  neutral: ['Hello Nadia,', 'I will send you the slides tomorrow morning.', 'Kind regards,'],
  formal: ['Dear Nadia,', 'Thank you for your message. I will send you the slides tomorrow morning, so that you have them well before Friday.', 'Yours sincerely,'],
}

/* A sheet of paper that is written again for every tone. */
function Letter({ tone, name }) {
  return (
    <figure className="flex flex-col">
      <div className="flex items-end gap-2.5">
        <Avatar name="Nadia" className="size-8 rounded-full text-[13px]" />
        <p className="rounded-[16px] rounded-bl-[5px] bg-page px-3.5 py-2 text-[14px] leading-5">Can you send me the slides for Friday?</p>
      </div>
      <div className="mt-3 ml-10 flex min-h-[11rem] flex-col rounded-[16px] border border-line bg-paper p-4 text-[14px] leading-[21px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tone} exit={{ opacity: 0, transition: { duration: 0.12 } }} className="space-y-3.5">
            {letters[tone].map((line, i) => <motion.p key={line} initial={{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }} animate={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }} transition={{ duration: 0.45, delay: i * 0.18, ease }}>{line}{i === 2 && <span className="block font-medium">{name}</span>}</motion.p>)}
          </motion.div>
        </AnimatePresence>
      </div>
      <figcaption className="mt-2.5 ml-10 text-[13px] leading-[18px] text-mute">An example, so you see the tone</figcaption>
    </figure>
  )
}

/* What the AI read out of the user's changes. Nothing of it counts before they say so. */
function Found({ found, known, onKeep, onDrop }) {
  const all = [...found.notes, ...known.filter((note) => !found.notes.includes(note))]
  const [kept, setKept] = useState(found.notes)
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }} className="mt-3 rounded-[16px] bg-page p-3.5">
      <p role="status" className="font-medium">I looked at {count(found.replies, 'reply', 'replies')} you changed. Is this you?</p>
      <ul className="mt-2.5 space-y-1">
        {all.map((note) => {
          const on = kept.includes(note)
          return (
            <li key={note}>
              <label className="flex cursor-pointer items-start gap-3 rounded-[12px] px-2 py-1.5 leading-5 transition-colors hover:bg-well">
                <input type="checkbox" checked={on} onChange={() => setKept(on ? kept.filter((k) => k !== note) : [...kept, note])} className="mt-0.5 size-4 shrink-0 accent-ink" />
                <span className={on ? '' : 'text-mute'}>{note}{!known.includes(note) ? <span className="ml-2 rounded-[6px] bg-well px-1.5 py-0.5 text-[12px] font-medium text-ink">new</span> : !found.notes.includes(note) && <span className="ml-2 text-[13px] text-mute">does not fit any more</span>}</span>
              </label>
            </li>
          )
        })}
      </ul>
      <div className="mt-3.5 flex flex-wrap gap-2">
        <button type="button" onClick={() => onKeep(all.filter((note) => kept.includes(note)))} className={`${primary} !h-9 !text-[13px]`}>Write like this</button>
        <button type="button" onClick={onDrop} className={`${quiet} !h-9 !text-[13px]`}>No, thanks</button>
      </div>
    </motion.div>
  )
}

/* Short notes on how the user writes. They add their own, or the AI finds them in the replies they have changed. */
function Style({ notes, save }) {
  const [own, setOwn] = useState('')
  const [found, setFound] = useState(null)
  const [busy, setBusy] = useState(false)
  const [hint, setHint] = useState('')
  const add = (e) => {
    e.preventDefault()
    const note = own.trim().replace(/\s+/g, ' ')
    if (note.length < 3) return
    if (!notes.includes(note)) save({ style: [...notes, note] })
    setOwn('')
  }
  const learn = async () => {
    setBusy(true)
    setHint('')
    try {
      const answer = await api('/account/style', { method: 'POST' })
      const same = answer.notes.length === notes.length && answer.notes.every((note) => notes.includes(note))
      if (same) setHint(notes.length ? 'Your notes already say how you write.' : 'I found nothing yet that is true for all your replies.')
      else setFound(answer)
    } catch (error) {
      setHint(error.message)
    }
    setBusy(false)
  }
  return (
    <div className="mt-5 border-t border-line pt-4 text-[14px]">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h3 className="text-[15px] leading-6 font-normal tracking-[-0.015em]">What makes it sound like you</h3>
          <p className="max-w-[52ch] text-[13px] leading-[19px] text-pretty text-mute">When you change my replies, I can learn from it. The replies you changed go to the AI once, when you press the button.</p>
        </div>
        <button type="button" disabled={busy || Boolean(found)} onClick={learn} className={`${quiet} !h-9 !text-[13px]`}><Icon path={icons.spark} />{busy ? 'I compare them' : 'Learn from my changes'}</button>
      </div>
      {hint && <p role="status" className="mt-3 leading-5">{hint}</p>}
      {found ? <Found found={found} known={notes} onDrop={() => setFound(null)} onKeep={(kept) => { save({ style: kept.slice(0, MOST) }); setFound(null) }} /> : (
        <>
          <ul className="mt-3.5 flex flex-wrap gap-1.5 empty:hidden">
            {notes.map((note) => (
              <li key={note} className="flex max-w-full items-center rounded-[11px] bg-page pl-3.5 leading-5"><span className="min-w-0 py-2">{note}</span>
                <button type="button" aria-label={`Remove: ${note}`} title="Remove" onClick={() => save({ style: notes.filter((n) => n !== note) })} className="grid size-9 shrink-0 place-items-center text-mute transition-colors hover:text-ink"><Icon path={icons.close} className="size-3" /></button>
              </li>
            ))}
          </ul>
          {notes.length < MOST && (
            <form onSubmit={add} className="relative mt-3 max-w-[30rem]">
              <label htmlFor="note" className="sr-only">Your own note</label>
              <input id="note" value={own} maxLength={160} onChange={(e) => setOwn(e.target.value)} placeholder="Or tell me: start with Salam, keep it short" className={`h-11 pr-12 !text-[14px] max-lg:!text-base ${field}`} />
              <button type="submit" aria-label="Add the note" disabled={own.trim().length < 3} className="absolute top-1.5 right-1.5 grid size-8 place-items-center rounded-[10px] bg-ink text-white transition-opacity disabled:opacity-25"><Icon path={icons.plus} /></button>
            </form>
          )}
        </>
      )}
    </div>
  )
}

/* How replies sound, who signs them, and when they are written. */
export default function Write() {
  const { user: { name, preferences } } = useApp()
  const [saved, save] = useSaving()
  const sign = useDraft(preferences.sign_as, (sign_as) => save({ sign_as }))
  const about = useDraft(preferences.about, (about) => save({ about }))
  return (
    <Part id="write" name="I write like you" saved={saved}>
      <p className={`${text} text-mute`}>My replies wait on your desk until you approve them.</p>
      <div className="mt-3.5 grid gap-x-8 gap-y-5 xl:grid-cols-2">
        <div className="min-w-0 space-y-4 text-[14px]">
          <Choice label="Tone" options={tones} value={preferences.tone} onPick={(tone) => save({ tone })} ground="bg-well" className="!text-[14px]" />
          <label className="block font-medium">Name under a reply<input {...sign} maxLength={100} placeholder={name} className={`mt-1.5 h-11 font-normal ${field}`} /></label>
          <label className="block font-medium">What I should know about you
            <textarea {...about} rows={3} maxLength={600} placeholder="I study computer science in Lahore. I have time on Tuesday and Thursday afternoons." className={`mt-1.5 field-sizing-content max-h-44 min-h-[5.6rem] resize-none py-2.5 leading-[22px] font-normal ${field}`} />
            <span className="mt-1.5 block text-[13px] leading-[18px] font-normal text-pretty text-mute">I use it only if it helps an answer. It goes to the AI with every reply, so please no secrets.</span>
          </label>
          <Toggle on={preferences.write_replies} onChange={(write_replies) => save({ write_replies })} note={preferences.write_replies ? 'As soon as an email waits for your answer' : 'I wait until you ask me, or a rule does'}>Write replies by myself</Toggle>
        </div>
        <Letter tone={preferences.tone} name={sign.value.trim() || name} />
      </div>
      <Style notes={preferences.style} save={save} />
    </Part>
  )
}
