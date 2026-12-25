import { useState } from 'react'
import { motion } from 'motion/react'
import { lanesOf, lengthOf, shortName, stepName, ticks, took } from '../../lib/activity.js'
import { count, lasted } from '../../lib/inbox.js'
import { card, heading, primary, quiet } from '../app/parts.jsx'
import { ease } from '../motion.jsx'


const said = (call) => `${shortName(call.model)} ${call.failed ? 'gave no answer after' : 'answered in'} ${took(call.ms)}`
const tokens = (call) => (call.failed ? 'The agent waited or asked another model.' : `It read ${call.tokens_in.toLocaleString('en-GB')} tokens and wrote ${call.tokens_out.toLocaleString('en-GB')}.`)

/* One step in its lane: a light bar for the whole step, and a black one for each time a model was working. */
function Step({ step, scale, delay, over, onOver }) {
  const percent = (ms) => `${(ms / scale) * 100}%`
  return (
    <>
      <motion.span
        aria-hidden="true" title={step.waited ? `The free AI plan needed a break of ${count(step.waited, 'second')}` : undefined} style={{ left: percent(step.at), width: `max(4px, ${percent(step.ms)})` }}
        initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.45, delay, ease }}
        className={`absolute inset-y-1 origin-left rounded-[4px] ${step.failed ? 'bg-[#c8c8c8]' : 'bg-well'}`}
      />
      {step.calls.map((call) => {
        const active = over === call
        const middle = (call.at + call.ms / 2) / scale
        return (
          <span key={call.at + call.model} style={{ left: percent(call.at), width: `max(5px, ${percent(call.ms)})` }} className="absolute inset-y-0 z-10">
            <motion.button
              type="button" aria-label={`${stepName(step.name)}. ${said(call)}. ${tokens(call)}`}
              onMouseEnter={() => onOver(call)} onMouseLeave={() => onOver(null)} onFocus={() => onOver(call)} onBlur={() => onOver(null)} onClick={() => onOver(active ? null : call)}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, delay: delay + 0.2 }}
              className={`absolute inset-x-px inset-y-1 rounded-[3px] outline-offset-2 transition-colors ${call.failed ? 'border border-ink bg-paper' : active ? 'bg-ink' : 'bg-[#5c5c5c]'}`}
            />
            {active && (
              <span role="presentation" className={`pointer-events-none absolute bottom-full z-20 mb-1 w-max max-w-60 rounded-[12px] bg-paper px-3 py-2 text-left text-[13px] leading-[18px] text-soft shadow-sheet ${middle < 0.3 ? 'left-0' : middle > 0.7 ? 'right-0' : 'left-1/2 -translate-x-1/2'}`}>
                <span className="block font-medium text-ink">{said(call)}</span>{tokens(call)}
              </span>
            )}
          </span>
        )
      })}
    </>
  )
}

/* The same facts as a table, for people who want to check every question. */
function Questions({ run }) {
  const calls = run.steps.flatMap((s) => s.calls.map((c) => ({ ...c, step: s.name }))).sort((a, b) => a.at - b.at)
  const cell = 'py-1.5 pr-5 whitespace-nowrap'
  return (
    <div className="-mx-1 overflow-x-auto px-1">
      <table className="w-full text-left text-[13px] leading-[18px] tabular-nums">
        <thead className="text-mute"><tr>{['Step', 'Model', 'After', 'Took', 'Tokens read', 'Tokens written'].map((name) => <th key={name} scope="col" className={`${cell} font-normal`}>{name}</th>)}</tr></thead>
        <tbody>
          {calls.map((c) => (
            <tr key={`${c.at}${c.model}`} className="border-t border-line">
              <td className={cell}>{stepName(c.step)}</td><td className={cell}>{shortName(c.model)}</td><td className={cell}>{took(c.at)}</td><td className={cell}>{took(c.ms)}</td>
              {c.failed ? <td colSpan={2} className={`${cell} text-ink`}>No answer</td> : <><td className={cell}>{c.tokens_in.toLocaleString('en-GB')}</td><td className={cell}>{c.tokens_out.toLocaleString('en-GB')}</td></>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* One run of the agent from left to right, like the voices of a song: who worked when, and for how long. */
export default function RunPicture({ run, detail, busy, onRetry }) {
  const [over, setOver] = useState(null)
  const [table, setTable] = useState(false)
  const lanes = detail ? lanesOf(detail) : []
  const scale = detail ? lengthOf(detail) : 1
  const waited = detail ? detail.steps.reduce((n, s) => n + (s.waited ?? 0), 0) : 0
  const facts = [
    run.when, run.auto && 'by itself', run.ms && `took ${lasted(run.ms)}`, waited > 0 && `${count(waited, 'second')} of breaks`,
    run.questions > 0 && `${count(run.questions, 'question')} to ${count(Object.keys(run.usage).length, 'model')}`,
  ].filter(Boolean).join(', ')

  return (
    <section aria-label="One run, step by step" className={`flex flex-col bg-paper ${card}`}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-72">
          <h2 className={heading}>{run.story}</h2>
          <p className="mt-2 text-[14px] leading-[21px] text-pretty text-mute first-letter:uppercase">{facts}</p>
        </div>
        {run.questions > 0 && detail && <button type="button" aria-pressed={table} onClick={() => setTable(!table)} className={`${quiet} !h-9 !text-[13px]`}>{table ? 'Show the picture' : 'Show every question'}</button>}
      </div>

      {run.trouble && (
        <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-page p-3.5 text-[14px] leading-[21px]">
          <p className="min-w-0 flex-1 basis-60 text-ink">{run.reason}</p>
          {onRetry && <button type="button" disabled={busy} onClick={onRetry} className={primary}>Try again</button>}
        </div>
      )}

      <div className="mt-4">
        {table && detail ? <Questions run={detail} /> : lanes.length > 0 ? (
          <div className="relative">
            {/* The seconds, as thin lines behind all lanes. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 left-0 lg:left-[13.5rem]">
              {ticks(scale).map(([ms, name]) => <span key={ms} style={{ left: `${(ms / scale) * 100}%` }} className="absolute inset-y-0 w-px bg-line"><span className={`absolute top-0 text-[12px] leading-4 whitespace-nowrap text-mute ${ms ? '-translate-x-1/2' : ''} ${ms / scale > 0.95 ? '-translate-x-full' : ''}`}>{name}</span></span>)}
            </div>
            <ol className="relative space-y-1 pt-6">
              {lanes.map((lane, i) => (
                <li key={lane.id} className="lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:items-center">
                  <span className="block pr-4 text-[14px] leading-[19px] max-lg:pt-1.5"><span className="font-medium">{lane.name}</span><span className={`block text-[13px] leading-[17px] max-lg:ml-2 max-lg:inline ${lane.failed ? 'text-ink' : 'text-mute'}`}>{lane.failed ? 'It stopped here' : lane.result}</span></span>
                  <span className="relative block h-7 lg:h-9">{lane.steps.map((s) => <Step key={s.at} step={s} scale={scale} delay={0.05 * i} over={over} onOver={setOver} />)}</span>
                </li>
              ))}
            </ol>
          </div>
        ) : <p className="py-10 text-center text-[14px] text-mute">{detail ? 'Nothing was written down for this run.' : 'One moment'}</p>}
      </div>

      {lanes.length > 0 && !table && (
        <p className="mt-auto flex flex-wrap gap-x-5 gap-y-1 pt-4 text-[13px] leading-[18px] text-mute">
          <span className="flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-4 rounded-[3px] bg-[#5c5c5c]" />An AI model answers</span>
          <span className="flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-4 rounded-[3px] bg-well" />Other work{waited > 0 && ', and breaks of the free AI plan'}</span>
        </p>
      )}
    </section>
  )
}
