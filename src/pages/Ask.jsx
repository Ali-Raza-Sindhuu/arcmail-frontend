import { useEffect, useRef, useState } from 'react'
import { notify } from '../components/Toaster.jsx'
import { card, primary, quiet, small, title } from '../components/app/parts.jsx'
import Answer, { SourceRow } from '../components/chat/Answer.jsx'
import { Icon, LogoTile, icons } from '../components/ui.jsx'
import { doing, questionsFor, useChat, wish } from '../lib/chat.js'
import { useSources } from '../lib/sources.js'
import { useApp } from '../lib/store.jsx'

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
        <span className="text-[13px] text-mute">Your Gmail does not change.</span>
      </div>
    </div>
  )
}

const can = [
  { icon: icons.search, name: 'Look things up', text: 'In the emails here, in your whole Gmail and in your jobs.' },
  { icon: icons.pen, name: 'Write a reply', text: 'It waits on the page Replies until you send it.' },
  { icon: icons.list, name: 'Tidy up', text: 'Mark as done, move, or set a date. I ask you first, every time.' },
  { icon: icons.lock, name: 'What I cannot do', text: 'Send, delete or forward an email. I have no tool for that.' },
]

/* The chat about the user's own emails. */
export default function Ask() {
  const { user, emails, tasks, jobs, refresh } = useApp()
  const chat = useChat(user.id, refresh)
  const [text, setText] = useState('')
  const box = useRef(null)
  const end = useRef(null)
  useEffect(() => { document.title = 'Ask | ARCMAIL' }, [])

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
    <main className="flex min-h-0 flex-1 flex-col px-4 pb-24 sm:px-7 lg:h-svh lg:pr-9 lg:pb-6 lg:pl-5">
      <header className="mx-auto flex w-full max-w-[82rem] items-end justify-between gap-4 pt-6 pb-4 lg:pt-8 lg:pb-5">
        <div className="min-w-0">
          <h1 className={title}>Ask</h1>
          <p className="mt-1.5 text-[14px] leading-[21px] text-mute">Ask me anything about your emails, tasks and jobs.</p>
        </div>
        {talk.length > 0 && <button type="button" disabled={busy} onClick={fresh} className={quiet}><Icon path={icons.plus} />New chat</button>}
      </header>

      <div className="mx-auto grid min-h-0 w-full max-w-[82rem] flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <section aria-label="Chat" className="flex min-h-0 flex-col overflow-hidden rounded-[20px] bg-paper">
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-5">
            <div className="mx-auto max-w-[44rem]">
              {!chat.talk && !busy && (chat.lost
                ? <div role="alert" className="py-8 text-center text-[14px]"><p>{chat.lost}</p><button type="button" onClick={chat.load} className={`mt-3 ${quiet}`}>Try again</button></div>
                : <p role="status" className="py-8 text-center text-[14px] text-mute">Opening our chat</p>)}
              {blank && (
                <div>
                  <LogoTile className="size-9 rounded-[11px]" />
                  <p className="mt-3 text-[18px] leading-6 tracking-[-0.02em]">What do you want to know?</p>
                  <ul aria-label="Examples" className="mt-3.5 flex flex-col items-start gap-1.5">
                    {questionsFor({ emails, tasks, jobs, gmail: user.gmail?.active }).map((q) => <li key={q}><button type="button" onClick={() => ask(q)} className="rounded-[12px] bg-page px-3.5 py-2 text-left text-[14px] leading-5 text-soft transition-colors hover:bg-well hover:text-ink">{q}</button></li>)}
                  </ul>
                </div>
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
                {problem && <p role="alert" className="flex gap-2.5 text-[14px] leading-5"><Icon path={icons.alert} className="mt-0.5 size-4" />{problem}</p>}
                {open && <p className="flex flex-wrap items-center gap-2.5 text-[14px] text-mute">{!problem && 'I did not get to an answer.'}<button type="button" onClick={() => ask(open)} className={`${quiet} !h-9 !text-[13px]`}><Icon path={icons.refresh} />Ask again</button></p>}
              </div>
              <div ref={end} className="h-5" />
            </div>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); ask(text) }} className="shrink-0 px-3 pb-3 sm:px-5 sm:pb-4">
            <div className="mx-auto flex max-w-[44rem] items-end gap-2 rounded-[18px] border border-edge p-1.5 pl-3.5 transition-colors focus-within:border-ink">
              <textarea
                ref={box} rows={1} maxLength={600} value={text} onChange={(e) => setText(e.target.value)} aria-label="Your question" placeholder={waiting.length ? 'Say yes or no above, or ask something else' : 'Ask about your emails'}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(text) } }}
                className="block field-sizing-content max-h-32 min-h-9 flex-1 resize-none bg-transparent py-2 text-[14px] leading-5 outline-none placeholder:text-mute max-lg:text-base"
              />
              <button type="submit" aria-label="Ask" disabled={!text.trim() || busy} className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-white transition-opacity disabled:opacity-30"><Icon path={icons.send} /></button>
            </div>
          </form>
        </section>

        <aside className={`self-start bg-paper max-xl:hidden ${card}`}>
          <h2 className={small}>What I can do here</h2>
          <ul className="mt-3 space-y-3.5">
            {can.map((c) => (
              <li key={c.name} className="flex gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-page text-soft"><Icon path={c.icon} /></span>
                <span className="text-[13px] leading-[18px]"><span className="block font-medium">{c.name}</span><span className="text-mute">{c.text}</span></span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-line pt-3 text-[13px] leading-[18px] text-mute">Your questions and the emails I need for them go to Groq, the AI service. The chat is deleted after 7 days, or when you start a new one.</p>
        </aside>
      </div>
    </main>
  )
}
