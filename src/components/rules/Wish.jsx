import { useRef, useState } from 'react'
import { examplesFor } from '../../lib/rules.js'
import { useApp } from '../../lib/store.jsx'
import { card, heading, primary } from '../app/parts.jsx'
import { Icon, icons } from '../ui.jsx'

/* The user says what they want, like to a person. `onAsk` makes a rule of it and answers with what is missing, if something is. */
export default function Wish({ onAsk, onByHand, className = '' }) {
  const { emails } = useApp()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const box = useRef(null)
  const ready = text.trim().length >= 8
  const ask = async () => {
    if (!ready || busy) return
    setBusy(true)
    setProblem('')
    const missing = await onAsk(text.trim())
    setBusy(false)
    if (missing) {
      setProblem(missing)
      box.current?.focus()
    } else setText('')
  }
  return (
    <section className={`flex flex-col bg-paper ${card} ${className}`}>
      <h2 className={heading}>What should always happen?</h2>
      <form onSubmit={(e) => { e.preventDefault(); ask() }} className="mt-3 rounded-[16px] border border-edge p-2.5 transition-colors focus-within:border-ink">
        <textarea
          ref={box} rows={2} maxLength={500} value={text} disabled={busy} onChange={(e) => setText(e.target.value)} aria-label="Your rule in your own words" placeholder="Say it in your own words. For example: emails from my library can wait."
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask() } }}
          className="block field-sizing-content max-h-40 min-h-[2.75rem] w-full resize-none bg-transparent px-1.5 pt-1 text-[14px] leading-[21px] max-lg:text-base outline-none placeholder:text-mute disabled:opacity-60"
        />
        <div className="mt-1.5 flex items-center justify-between gap-3">
          <button type="button" onClick={onByHand} className="h-9 rounded-full px-2 text-[13px] font-medium text-soft transition-colors hover:bg-page hover:text-ink">Build it by hand</button>
          <button type="submit" aria-disabled={!ready || busy} onMouseDown={(e) => e.preventDefault()} className={`${primary} !h-9 !text-[13px] ${ready && !busy ? '' : 'cursor-default opacity-40'}`}>{busy ? 'One moment' : 'Make a rule'}<Icon path={icons.send} /></button>
        </div>
      </form>
      <div aria-live="polite">
        {busy && <p className="mt-3 flex items-center gap-2.5 text-[14px] leading-5 text-soft"><span className="size-2 animate-pulse rounded-full bg-ink" />I am turning your words into a rule. You check it before it works.</p>}
        {problem && <p className="mt-3 flex gap-2.5 text-[14px] leading-5 "><Icon path={icons.alert} className="mt-0.5 size-4" />{problem}</p>}
      </div>
      {!busy && (
        <ul aria-label="Examples" className="mt-auto flex flex-wrap gap-1.5 pt-3">
          {examplesFor(emails).map((words) => <li key={words} className="flex max-w-full"><button type="button" onClick={() => { setText(words); setProblem(''); box.current.focus() }} className="max-w-full rounded-[11px] bg-page px-3 py-1.5 text-left text-[13px] leading-[18px] text-soft transition-colors hover:bg-well hover:text-ink">{words}</button></li>)}
        </ul>
      )}
    </section>
  )
}
