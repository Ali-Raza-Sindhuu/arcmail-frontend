import { useEffect, useId, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { answerTo } from '../../data/demo.js'
import { ease } from '../motion.jsx'
import { Avatar, Icon, icons } from '../ui.jsx'
import { Tag } from './parts.jsx'

function Message({ mine, from, when = 'Just now', children }) {
  if (mine) return <p className="ml-auto w-fit max-w-[85%] rounded-[1.1rem] rounded-br-[0.3rem] bg-ink px-4 py-2.5 break-words whitespace-pre-line text-white">{children}</p>
  return (
    <div className="flex gap-3">
      <Avatar name={from} className="size-[2.45rem] rounded-[0.65rem] text-[1rem]" />
      <div className="min-w-0">
        <p><span className="font-semibold">{from}</span> <span className="ml-1 text-mute max-sm:ml-0 max-sm:inline-block">{when}</span></p>
        <div className="mt-0.5 whitespace-pre-line text-soft">{children}</div>
      </div>
    </div>
  )
}

/* An email with ARCMAIL's draft under it, as in the app. Here the visitor can also send it, and gets an answer.
   `said` is everything written after the email. `quick` are replies to send with one click. */
export default function Chat({ subject, tag, tone, from, when, text, draft, answers, quick = [], said, setSaid, className = '' }) {
  const [value, setValue] = useState(said.length ? '' : draft)
  const [waiting, setWaiting] = useState(0)
  const [copied, setCopied] = useState(false)
  const log = useRef(null)
  const id = useId()
  const name = from.split(' ')[0]
  const empty = !value.trim()
  // On a phone the box is one line after the first message, like in any chat app.
  const chatting = said.length > 0
  const left = quick.filter((q) => !said.some((m) => m.text === q))

  // Shows the newest message without moving the page.
  useEffect(() => { if (said.length) log.current.scrollTop = log.current.scrollHeight }, [said.length, waiting])

  const send = (words) => {
    const mine = words.trim()
    if (!mine) return
    // The sent words leave the box, and so does a draft that nobody changed.
    setValue((v) => (v === words || v === draft ? '' : v))
    setSaid((all) => [...all, { mine: true, text: mine }])
    setWaiting((n) => n + 1)
    setTimeout(() => {
      setWaiting((n) => n - 1)
      // Empty means that the demo was started again in the meantime.
      setSaid((all) => (all.length ? [...all, { text: answerTo(mine, answers, all) }] : all))
    }, 1500)
  }
  const copy = () => navigator.clipboard.writeText(value).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600) }, () => {})

  return (
    <div className={`flex min-h-0 flex-1 flex-col p-4 text-[1.03rem] leading-[1.55rem] lg:px-[1.15rem] lg:pt-[1.2rem] lg:pb-3 ${className}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <h3 className="text-[1.25rem] leading-7 font-semibold tracking-[-0.015em]">{subject}</h3>
        <Tag tone={tone}>{tag}</Tag>
      </div>

      <div ref={log} role="log" aria-label={`Messages with ${name}`} className="mt-4 min-h-0 flex-1 space-y-4 overflow-y-auto scroll-smooth motion-reduce:scroll-auto max-lg:max-h-[24rem]">
        <Message from={from} when={when}>{text}</Message>
        {said.map((m, i) => (
          <motion.div key={i} initial={m.mine && { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }}>
            <Message mine={m.mine} from={from}>{m.text}</Message>
          </motion.div>
        ))}
        {waiting > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
            <Message from={from} when="is writing">
              <span aria-hidden="true" className="flex h-[1.55rem] items-center gap-1">
                {[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-pulse rounded-full bg-mute" style={{ animationDelay: `${i * 0.25}s` }} />)}
              </span>
            </Message>
          </motion.div>
        )}
      </div>

      {left.length > 0 && (
        <div role="group" aria-label="Ready replies" className="mt-4 flex flex-wrap gap-2 text-[0.95rem]">
          {/* They wait for the answer, so a double click does not send the next one too. */}
          {left.map((q) => <button key={q} type="button" disabled={waiting > 0} onClick={() => send(q)} className="h-[2.2rem] rounded-full border border-edge px-3.5 font-medium transition-[color,background-color,border-color,opacity] not-disabled:hover:border-ink not-disabled:hover:bg-page disabled:cursor-default disabled:opacity-50">{q}</button>)}
        </div>
      )}
      <form onSubmit={(e) => { e.preventDefault(); send(value) }} className={`mt-4 rounded-[0.9rem] border border-line bg-paper shadow-[0_6px_18px_-10px_rgb(15_15_15/0.18)] transition-colors focus-within:border-ink sm:p-4 ${chatting ? 'max-sm:flex max-sm:items-end max-sm:gap-2 max-sm:rounded-[1.5rem] max-sm:p-1 max-sm:pl-4' : 'max-sm:p-3'}`}>
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-[0.95rem] max-sm:sr-only">
          <label htmlFor={id} className="whitespace-nowrap"><span className="text-mute">To:</span> <span className="ml-1 font-medium">{from}</span></label>
          {!chatting && <Tag className="max-sm:hidden"><Icon path={icons.spark} className="size-[0.95rem]" />Draft ready</Tag>}
        </div>
        <textarea
          id={id} rows={chatting ? 1 : 2} value={value} onChange={(e) => setValue(e.target.value)} placeholder={`Write to ${name}`} enterKeyHint="send"
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(value) } }}
          className={`block field-sizing-content max-h-[7.9rem] w-full resize-none bg-transparent outline-none placeholder:text-[#74777c] sm:mt-2.5 sm:min-h-[3.1rem] ${chatting ? 'max-sm:min-w-0 max-sm:flex-1 max-sm:py-[0.45rem]' : 'max-sm:px-1'}`}
        />
        <div className={`flex items-center gap-2 sm:mt-3 ${chatting ? '' : 'max-sm:mt-2.5'}`}>
          {!chatting && <Tag className="mr-auto sm:hidden"><Icon path={icons.spark} className="size-[0.95rem]" />Draft ready</Tag>}
          <span className="mr-auto pr-2 text-[0.875rem] leading-[1.2rem] text-mute max-sm:hidden">In ARCMAIL nothing leaves without your click</span>
          {!empty && <button type="button" onClick={copy} aria-label={copied ? 'Copied' : 'Copy the text'} title="Copy" className={`grid size-[2.4rem] shrink-0 place-items-center rounded-[0.6rem] text-soft transition-colors hover:bg-page hover:text-ink ${chatting ? 'max-sm:hidden' : ''}`}><Icon path={copied ? icons.check : icons.copy} className="size-[1.1rem]" /></button>}
          {/* Not `disabled`, and no focus on a click: whoever is typing stays in the text box. */}
          <button type="submit" aria-disabled={empty} onMouseDown={(e) => e.preventDefault()} className={`inline-flex h-[2.4rem] shrink-0 items-center justify-center gap-2 bg-ink text-[1rem] font-medium text-white transition-[background-color,opacity] max-sm:w-[2.4rem] sm:rounded-[0.6rem] sm:px-4 ${chatting ? 'max-sm:rounded-full' : 'max-sm:rounded-[0.6rem]'} ${empty ? 'cursor-default opacity-35' : 'hover:bg-[#2b2b2b]'}`}><Icon path={icons.send} className="size-[1.05rem]" /><span className="max-sm:sr-only">Send</span></button>
        </div>
      </form>
    </div>
  )
}
