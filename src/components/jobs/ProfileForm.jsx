import { useId, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { api } from '../../lib/api.js'
import { count } from '../../lib/inbox.js'
import { gaps, jobTypes, workTypes } from '../../lib/jobs.js'
import { useApp } from '../../lib/store.jsx'
import { field } from '../app/CategoryEditor.jsx'
import { quiet } from '../app/parts.jsx'
import { ease } from '../motion.jsx'
import { Icon, icons } from '../ui.jsx'

export const emptyProfile = { about: { headline: '', skills: [], experience: [], education: [], languages: [] }, wishes: { types: [], work: [], places: [] } }
const LARGEST = 4_000_000

/* Short words side by side. Enter or a comma adds one. */
export function Words({ label, hideLabel, note, values, onChange, placeholder, most = 60, longest = 60, children }) {
  const id = useId()
  const [text, setText] = useState('')
  const add = (raw) => {
    const known = new Set(values.map((v) => v.toLowerCase()))
    const fresh = raw.split(',').map((w) => w.trim().replace(/\s+/g, ' ').slice(0, longest)).filter((w) => w && !known.has(w.toLowerCase()) && known.add(w.toLowerCase()))
    if (fresh.length) onChange([...values, ...fresh].slice(0, most))
    setText('')
  }
  return (
    <div>
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'font-medium'}>{label}</label>
      {note && <p className="text-[13px] leading-[18px] text-mute">{note}</p>}
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 rounded-[14px] border border-edge bg-paper p-1.5 transition-colors focus-within:border-ink hover:border-[#8a8a8a]">
        {values.map((v) => (
          <span key={v} className="flex h-8 max-w-full items-center gap-0.5 rounded-[9px] bg-page pl-3 text-[14px]"><span className="truncate">{v}</span>
            <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(values.filter((x) => x !== v))} className="grid size-8 shrink-0 place-items-center text-mute transition-colors hover:text-ink"><Icon path={icons.close} className="size-3" /></button>
          </span>
        ))}
        <input
          id={id} value={text} placeholder={values.length ? 'Add more' : placeholder}
          onChange={(e) => (e.target.value.includes(',') ? add(e.target.value) : setText(e.target.value))} onBlur={() => add(text)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(text) } else if (e.key === 'Backspace' && !text && values.length) onChange(values.slice(0, -1)) }}
          className="h-8 min-w-28 flex-1 bg-transparent px-2 text-[14px] outline-none placeholder:text-mute max-lg:text-base"
        />
      </div>
      {children}
    </div>
  )
}

/* Longer lines, one below the other. */
function Lines({ label, note, values, onChange, placeholder, button, longest }) {
  const set = (at, text) => onChange(values.map((v, i) => (i === at ? text : v)))
  return (
    <fieldset>
      <legend className="font-medium">{label}</legend>
      <p className="text-[13px] leading-[18px] text-mute">{note}</p>
      <ul className="mt-1.5 space-y-2">
        {values.map((v, i) => (
          <li key={i} className="flex items-start gap-1">
            <textarea rows={1} aria-label={`${label}, line ${i + 1}`} maxLength={longest} value={v} autoFocus={!v} onChange={(e) => set(i, e.target.value.replace(/\n/g, ' '))} placeholder={placeholder} className={`field-sizing-content min-h-11 resize-none py-2.5 !text-[14px] leading-[21px] max-lg:!text-base ${field}`} />
            <button type="button" aria-label={`Remove line ${i + 1}`} title="Remove" onClick={() => onChange(values.filter((_, n) => n !== i))} className="mt-1 grid size-9 shrink-0 place-items-center rounded-full text-mute transition-colors hover:bg-page hover:text-ink"><Icon path={icons.close} className="size-3.5" /></button>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => onChange([...values, ''])} className={`mt-2 ${quiet} !h-9 !text-[13px]`}><Icon path={icons.plus} />{button}</button>
    </fieldset>
  )
}

/* Several can be on at the same time. */
function Picks({ label, options, values, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map(([id, name]) => {
        const on = values.includes(id)
        return <button key={id} type="button" aria-pressed={on} onClick={() => onChange(on ? values.filter((v) => v !== id) : [...values, id])} className={`h-9 rounded-full border px-3.5 text-[13px] font-medium transition-colors ${on ? 'border-ink bg-ink text-white' : 'border-edge hover:border-ink'}`}>{name}</button>
      })}
    </div>
  )
}

/* The fast way: the AI fills the form from a CV, and the user checks it. */
function Cv({ filled, onRead }) {
  const file = useRef(null)
  const [text, setText] = useState(null)
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const [problem, setProblem] = useState('')
  const read = async (cv) => {
    if (!cv) return
    if (cv.size > LARGEST) return setProblem('This file is too large. Copy the text of your CV and paste it here.')
    if (cv.type && !['application/pdf', 'text/plain'].includes(cv.type)) return setProblem('I can read a PDF or a text file. You can also paste the text.')
    setBusy(true)
    setProblem('')
    try {
      onRead(await api('/profile/read', { method: 'POST', body: cv }))
      setText(null)
    } catch (error) {
      setProblem(error.message)
    }
    setBusy(false)
  }
  return (
    <section
      onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); if (!busy) read(e.dataTransfer.files[0]) }}
      className={`rounded-[18px] bg-page p-4 ring-ink transition-shadow ${over ? 'ring-2' : ''}`}
    >
      {busy ? (
        <div role="status"><p className="font-medium">I am reading your CV</p><div className="mt-4 space-y-2.5">{['w-1/2', 'w-11/12', 'w-3/4'].map((width, i) => <motion.span key={width} aria-hidden="true" className={`block h-2.5 origin-left rounded-full bg-[#dcdcdc] ${width}`} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, delay: i * 0.4, ease }} />)}</div></div>
      ) : filled ? (
        <p role="status" className="text-[14px] leading-[21px]"><span className="block font-medium">This is what I found in your CV</span><span className="text-soft">Please check it and change what is wrong. Nothing is saved before you press Save.</span></p>
      ) : (
        <>
          <p className="font-medium">Do you have a CV?</p>
          <p className="mt-0.5 text-[13px] leading-[19px] text-pretty text-soft">I fill in this form for you. The text goes to OpenAI or Groq, the AI services, one time. ARCMAIL does not save your CV, and I leave out your address, phone and birthday.</p>
          {text === null ? (
            <div className="mt-3.5 flex flex-wrap gap-2">
              <button type="button" onClick={() => file.current.click()} className={`${quiet} !h-9 !text-[13px]`}><Icon path={icons.folder} />Choose a PDF</button>
              <button type="button" onClick={() => setText('')} className={`${quiet} !h-9 !text-[13px]`}><Icon path={icons.copy} />Paste the text</button>
              <input ref={file} type="file" accept="application/pdf,text/plain" aria-label="Your CV" onChange={(e) => { read(e.target.files[0]); e.target.value = '' }} className="hidden" />
            </div>
          ) : (
            <div className="mt-3.5">
              <textarea autoFocus aria-label="Text of your CV" maxLength={30000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste it here" className={`h-32 resize-none py-2.5 !text-[14px] leading-[21px] max-lg:!text-base ${field}`} />
              <div className="mt-2 flex gap-2"><button type="button" disabled={text.trim().length < 80} onClick={() => read(new Blob([text], { type: 'text/plain' }))} className={`${quiet} !h-9 !text-[13px]`}>Read it</button><button type="button" onClick={() => setText(null)} className="h-9 px-3 text-[13px] font-medium text-soft hover:text-ink">Cancel</button></div>
            </div>
          )}
        </>
      )}
      {problem && <p role="alert" className="mt-3 text-[13px] leading-[19px] text-ink">{problem}</p>}
    </section>
  )
}

/* What the user can do and what they look for. `value` has the parts `about` and `wishes`. */
export default function ProfileForm({ value, onChange }) {
  const { jobs } = useApp()
  const [filled, setFilled] = useState(false)
  const { about, wishes } = value
  const setAbout = (patch) => onChange({ ...value, about: { ...about, ...patch } })
  const setWishes = (patch) => onChange({ ...value, wishes: { ...wishes, ...patch } })
  const known = new Set(about.skills.map((s) => s.toLowerCase()))
  // Skills the user has typed in stay, also if the CV does not name them.
  const fill = (found) => {
    const inCv = new Set(found.skills.map((s) => s.toLowerCase()))
    onChange({ ...value, about: { ...found, skills: [...found.skills, ...about.skills.filter((s) => !inCv.has(s.toLowerCase()))].slice(0, 60) } })
    setFilled(true)
  }
  const wanted = gaps(jobs).filter((g) => !known.has(g.need.toLowerCase()) && g.need.length <= 60).slice(0, 6)
  return (
    <div className="space-y-6 text-[14px]">
      <Cv filled={filled} onRead={fill} />
      <label className="block font-medium">You in one line
        <input value={about.headline} maxLength={160} onChange={(e) => setAbout({ headline: e.target.value })} placeholder="Computer science student who builds web apps" className={`mt-1.5 h-11 font-normal ${field}`} />
      </label>
      <Words label="Skills" note="Tools, languages and methods, each on its own" values={about.skills} onChange={(skills) => setAbout({ skills })} placeholder="React, Excel, Python">
        {wanted.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[13px]"><span className="mr-1 text-mute">Your open jobs also ask for</span>
            {wanted.map((g) => <button key={g.need} type="button" title={`${count(g.jobs, 'job')}. Press it if you know this`} onClick={() => setAbout({ skills: [...about.skills, g.need].slice(0, 60) })} className="flex h-7 items-center gap-1 rounded-[8px] border border-dashed border-[#a8a8a8] px-2 font-medium transition-colors hover:border-ink"><Icon path={icons.plus} className="size-3" />{g.need}</button>)}
          </div>
        )}
      </Words>
      <Lines label="Work and projects" note="What you did, where, and for how long" values={about.experience} longest={400} onChange={(experience) => setAbout({ experience })} placeholder="Web developer intern at Brightweb, 6 months: built product pages in React" button="Add a line" />
      <Lines label="Education" note="Your degree, the place, and how far you are" values={about.education} longest={300} onChange={(education) => setAbout({ education })} placeholder="BSc Computer Science, 5th semester, City University" button="Add a line" />
      <Words label="Languages" note="With your level" values={about.languages} most={15} onChange={(languages) => setAbout({ languages })} placeholder="English fluent" />
      <div className="space-y-3 border-t border-line pt-5">
        <div><p className="font-medium">What you look for</p><p className="text-[13px] leading-[18px] text-mute">Leave it empty if everything is fine for you.</p></div>
        <Picks label="Kind of job" options={jobTypes} values={wishes.types} onChange={(types) => setWishes({ types })} />
        <Picks label="Where you work" options={workTypes} values={wishes.work} onChange={(work) => setWishes({ work })} />
        <Words label="Places" values={wishes.places} most={10} onChange={(places) => setWishes({ places })} placeholder="Lahore, Berlin" />
      </div>
    </div>
  )
}

/* Without empty lines, the way the server wants it. */
export const tidyProfile = ({ about, wishes }) => {
  const full = (list) => list.map((t) => t.trim()).filter(Boolean)
  return { about: { ...about, headline: about.headline.trim(), experience: full(about.experience), education: full(about.education) }, wishes }
}
