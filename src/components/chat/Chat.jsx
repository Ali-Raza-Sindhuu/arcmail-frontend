import { useEffect, useRef, useState } from 'react'
import { doing, questionsFor, useChat, wish } from '../../lib/chat.js'
import { useSources } from '../../lib/sources.js'
import { useApp } from '../../lib/store.jsx'
import { notify } from '../Toaster.jsx'
import { Close } from '../app/Open.jsx'
import { bar, primary, quiet } from '../app/parts.jsx'
import { Icon, icons } from '../ui.jsx'
import Answer, { SourceRow } from './Answer.jsx'

/* What the agent wants to change. Nothing happens before the user says yes. */
function Decision({ waiting, busy, onDecide }) {
  const find = useSources()
  const wishes = waiting.map(wish)
  return (
    <div role="group" aria-label="Your decision" className="rounded-[18px] border border-edge p-3.5">
      {wishes.map((w, i) => (
        <div key={i} className={i ? 'mt-3' : ''}>
          <p className="text-[14px] leading-5 font-medium">{w.text}</p>
          <ul className="mt-2 space-y-1.5">{w.keys.map(find).filter(Boolean).map((s) => <li key={s.key}><SourceRow source={s} /></li>)}</ul>
        </div>
      ))}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" disabled={busy} onClick={() => onDecide(true)} className={`${primary} !h-9 !text-[13px]`}>{wishes.length === 1 ? wishes[0].yes : 'Yes, do all of it'}</button>
        <button type="button" disabled={busy} onClick={() => onDecide(false)} className={`${quiet} !h-9 !text-[13px]`}>No</button>
      </div>
    </div>
  )
}

/* The chat about the user's own emails. It stands in the panel beside every page. */
export default function Chat() {
  const { user, emails, tasks, jobs, refresh } = useApp()
  const chat = useChat(user.id, refresh)
  const [text, setText] = useState('')
  const box = useRef(null)
  const end = useRef(null)

  const talk = chat.talk ?? []
  const { asked, busy, problem, waiting, steps } = chat
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [talk.length, asked, waiting.length, steps.length, problem])

  const ask = (words) => {
    if (!words.trim() || busy) return
    setText('')
    chat.ask(words.trim())
  }
  const fresh = async () => {
    try {
      await chat.clear()
      box.current?.focus()
    } catch (error) {
      notify({ variant: 'error', title: 'That did not work', message: error.message })
    }
  }
  const last = talk.at(-1)
  // A question that got no answer, maybe because the page was closed.
  const open = !busy && !waiting.length && !asked && last && !last.answer && !last.steps.some((s) => s.refused) ? last.question : !busy ? asked : null
  const blank = chat.talk && !talk.length && !asked

  return (
    <section aria-label="Chat" className="flex min-h-0 flex-1 flex-col">
      <div className={bar}>
        <h2 className="flex items-center gap-2 pl-2 text-[15px] leading-6"><Icon path={icons.chat} />Ask</h2>
        {talk.length > 0 && <button type="button" disabled={busy} onClick={fresh} className="ml-auto flex h-9 items-center gap-1.5 rounded-[10px] px-3 text-[13px] font-medium transition-colors hover:bg-page disabled:opacity-40"><Icon path={icons.plus} />New chat</button>}
        <span className={talk.length ? '' : 'ml-auto'}><Close /></span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-5">
        {!chat.talk && !busy && (chat.lost
          ? <div role="alert" className="py-8 text-center text-[14px]"><p>{chat.lost}</p><button type="button" onClick={chat.load} className={`mt-3 ${quiet}`}>Try again</button></div>
          : <p role="status" className="py-8 text-center text-[14px] text-mute">Opening our chat</p>)}
        {blank && (
          <ul aria-label="Examples" className="flex flex-col items-start gap-1.5">
            {questionsFor({ emails, tasks, jobs, gmail: user.gmail?.active }).slice(0, 4).map((q) => <li key={q}><button type="button" onClick={() => ask(q)} className="rounded-[12px] bg-page px-3.5 py-2 text-left text-[14px] leading-5 text-soft transition-colors hover:bg-well hover:text-ink">{q}</button></li>)}
          </ul>
        )}
        <ol className="space-y-6">
          {talk.map((turn, i) => (
            <Answer key={turn.id ?? i} turn={turn}>
              {i === talk.length - 1 && !asked && waiting.length > 0 && <Decision waiting={waiting} busy={busy} onDecide={chat.decide} />}
            </Answer>
          ))}
          {asked && <Answer turn={{ question: asked, steps: [], cards: [] }} />}
        </ol>
        <div aria-live="polite" className="space-y-2.5 pt-3">
          {busy && <p className="flex items-center gap-2.5 text-[14px] leading-5 text-soft"><span className="size-2 animate-pulse rounded-full bg-ink" />{doing(steps.at(-1))}</p>}
          {problem && <p role="alert" className="flex gap-2.5 text-[14px] leading-5"><Icon path={icons.alert} className="mt-0.5 size-4 text-red" />{problem}</p>}
          {open && <p className="flex flex-wrap items-center gap-2.5 text-[14px] text-mute">{!problem && 'I did not get to an answer.'}<button type="button" onClick={() => ask(open)} className={`${quiet} !h-9 !text-[13px]`}><Icon path={icons.refresh} />Ask again</button></p>}
        </div>
        <div ref={end} className="h-5" />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); ask(text) }} className="shrink-0 px-3 pb-3 sm:px-4">
        <div className="flex items-end gap-2 rounded-[18px] border border-edge p-1.5 pl-3.5 transition-colors focus-within:border-ink">
          <textarea
            ref={box} data-first rows={1} maxLength={600} value={text} onChange={(e) => setText(e.target.value)} aria-label="Your question" placeholder={waiting.length ? 'Say yes or no above, or ask something else' : 'Ask about your emails'}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(text) } }}
            className="block field-sizing-content max-h-32 min-h-9 flex-1 resize-none bg-transparent py-2 text-[14px] leading-5 outline-none placeholder:text-mute max-lg:text-base"
          />
          <button type="submit" aria-label="Ask" disabled={!text.trim() || busy} className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-white transition-opacity disabled:opacity-30"><Icon path={icons.send} /></button>
        </div>
        <p className="mt-2 text-center text-[12px] leading-4 text-mute">OpenAI or Groq (AI) reads your question and the emails it needs. Deleted after 7 days.</p>
      </form>
    </section>
  )
}
