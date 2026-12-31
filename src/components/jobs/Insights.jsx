import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { count } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import { Fold, Nothing, quiet } from '../app/parts.jsx'
import { Icon, icons } from '../ui.jsx'

const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
const share = (part, all) => Math.round((part / all) * 100)
// A share of three applications says nothing, so small numbers stay numbers.
const ENOUGH = 5
const wayNames = { board: 'Open jobs you found here', mail: 'Jobs from your mail', own: 'Jobs you added' }
const weekName = (start) => new Date(`${start}T00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

/* A share with the numbers it was counted from. */
function Rate({ name, part, all, of }) {
  const enough = all >= ENOUGH
  return (
    <div className="min-w-0">
      <dt className="text-[14px] leading-5 text-soft">{name}</dt>
      <dd className="mt-1">
        <span className="text-[34px] leading-10 tracking-[-0.04em] tabular-nums">{!all ? '–' : enough ? <>{share(part, all)}<span className="ml-0.5 text-[20px] text-mute">%</span></> : <>{part}<span className="mx-1 text-[20px] text-mute">of</span>{all}</>}</span>
        <span className="block text-[13px] leading-[19px] text-mute">{!all ? `No ${of} yet` : enough ? `${part} of ${count(all, of)}` : `Too few for a share`}</span>
      </dd>
    </div>
  )
}

/* How far the applications came. Each bar is a part of the one above it. */
function Funnel({ data }) {
  const steps = [['Applied', data.applied], ['They answered', data.answered], ['Interview', data.interviews], ['Offer', data.offers]]
  return (
    <ol className="mt-4 space-y-1">
      {steps.map(([name, n], i) => {
        const before = i ? steps[i - 1][1] : 0
        return (
          <li key={name} title={i && before ? `${n} of ${before}` : undefined} className="group grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-4 text-[14px] leading-5 max-sm:grid-cols-[6rem_minmax(0,1fr)]">
            <span className="text-soft">{name}</span>
            <span className="flex h-9 items-center gap-3">
              <span style={{ width: `${data.applied ? Math.max((n / data.applied) * 100, n ? 1.5 : 0) : 0}%` }} className={`block h-6 rounded-r-[4px] transition-[width] duration-700 ${n ? 'bg-ink' : ''}`} />
              <span className="shrink-0 tabular-nums">{n}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/* Twelve weeks. Two bars for each: what the user sent, and what came back. */
function Weeks({ weeks }) {
  const [at, setAt] = useState(null)
  const top = Math.max(4, ...weeks.flatMap((w) => [w.applied, w.answered]))
  const lines = [top, Math.round(top / 2), 0]
  const series = [['applied', 'You applied', 'bg-ink'], ['answered', 'They answered', 'bg-[#9b9b9b]']]
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] leading-5 text-soft">{series.map(([key, name, look]) => <span key={key} className="flex items-center gap-2"><span aria-hidden="true" className={`size-2.5 rounded-[3px] ${look}`} />{name}</span>)}</div>
      <div className="mt-4 grid grid-cols-[1.5rem_minmax(0,1fr)] text-[12px] leading-4 text-mute tabular-nums">
        <div aria-hidden="true" className="relative h-40">{lines.map((n) => <span key={n} style={{ bottom: `${(n / top) * 100}%` }} className="absolute left-0 translate-y-1/2">{n}</span>)}</div>
        <div className="relative h-40" onPointerLeave={() => setAt(null)}>
          {lines.map((n) => <span key={n} aria-hidden="true" style={{ bottom: `${(n / top) * 100}%` }} className={`absolute inset-x-0 h-px ${n ? 'bg-line' : 'bg-[#a8a8a8]'}`} />)}
          <div className="absolute inset-0 flex">
            {weeks.map((w, i) => (
              <button key={w.start} type="button" onPointerEnter={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)} aria-label={`Week of ${weekName(w.start)}: you applied ${w.applied} times, ${w.answered} answers`} className={`relative flex h-full min-w-0 flex-1 cursor-default items-end justify-center gap-0.5 rounded-[6px] outline-offset-0 ${at === i ? 'bg-ink/[0.04]' : ''}`}>
                {series.map(([key, , look]) => <span key={key} style={{ height: `${(w[key] / top) * 100}%` }} className={`w-[34%] max-w-3.5 rounded-t-[4px] ${look}`} />)}
              </button>
            ))}
          </div>
          {at !== null && (
            <div role="status" style={{ left: `${((at + 0.5) / weeks.length) * 100}%` }} className={`pointer-events-none absolute bottom-[calc(100%-2.5rem)] z-10 w-max rounded-[12px] bg-paper px-3 py-2 text-[13px] leading-[19px] text-ink shadow-sheet ring-1 ring-ink/5 ${at > 8 ? '-translate-x-full' : at < 3 ? '' : '-translate-x-1/2'}`}>
              <p className="text-mute">Week of {weekName(weeks[at].start)}</p>
              {series.map(([key, name, look]) => <p key={key} className="flex items-center gap-2"><span aria-hidden="true" className={`size-2 rounded-[2px] ${look}`} />{name}<span className="ml-auto pl-4 font-medium">{weeks[at][key]}</span></p>)}
            </div>
          )}
        </div>
        <span />
        <div aria-hidden="true" className="mt-2 flex">{weeks.map((w, i) => <span key={w.start} className="min-w-0 flex-1 text-center whitespace-nowrap">{i % 3 === 2 ? weekName(w.start) : ''}</span>)}</div>
      </div>
      <Fold name="As a table" className="mt-3">
        <table className="w-full text-[13px] leading-5 tabular-nums"><thead className="text-left text-mute"><tr><th scope="col" className="py-1 font-normal">Week of</th><th scope="col" className="py-1 text-right font-normal">You applied</th><th scope="col" className="py-1 text-right font-normal">They answered</th></tr></thead><tbody>{weeks.map((w) => <tr key={w.start} className="border-t border-line"><td className="py-1">{weekName(w.start)}</td><td className="text-right">{w.applied}</td><td className="text-right">{w.answered}</td></tr>)}</tbody></table>
      </Fold>
    </>
  )
}

/* How the applications go. Everything here is counted from the user's emails and their own moves. */
export default function Insights({ set }) {
  const { jobs } = useApp()
  const [data, setData] = useState(null)
  const [problem, setProblem] = useState('')
  useEffect(() => { api(`/jobs/insights?timezone=${encodeURIComponent(zone)}`).then(setData, (error) => setProblem(error.message)) }, [jobs])
  const late = jobs.filter((j) => j.follow_up?.now)
  if (!data) return <Nothing>{problem || ''}</Nothing>
  if (!data.applied) return <Nothing><span>Nothing to count yet. Your first application starts it.<span className="mt-3 block"><button type="button" onClick={() => set({ view: 'find' })} className={quiet}><Icon path={icons.search} />Find a job</button></span></span></Nothing>
  const box = 'min-w-0 border-t border-line px-4 py-5 lg:px-5'
  return (
    <main className="min-h-0 flex-1 overflow-y-auto pb-32 lg:pb-5">
      <div className="-mt-px grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <section className={`${box} lg:col-span-2`}>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
            <Rate name="Response rate" part={data.answered} all={data.applied} of="application" />
            <Rate name="Interview rate" part={data.interviews} all={data.applied} of="application" />
            <Rate name="Interviews that led to an offer" part={data.offers} all={data.interviews} of="interview" />
            <div><dt className="text-[14px] leading-5 text-soft">First answer after</dt><dd className="mt-1"><span className="text-[34px] leading-10 tracking-[-0.04em] tabular-nums">{data.days_to_answer === null ? '–' : <>{data.days_to_answer < 1 ? '<1' : Math.round(data.days_to_answer)}<span className="ml-1.5 text-[20px] text-mute">{Math.round(data.days_to_answer) <= 1 ? 'day' : 'days'}</span></>}</span><span className="block text-[13px] leading-[19px] text-mute">{data.days_to_answer === null ? 'No answer yet' : 'Half of them were faster'}</span></dd></div>
          </dl>
        </section>
        <section className={box}><h2 className="text-[15px] leading-6">How far they came</h2><Funnel data={data} /></section>
        <section className={`${box} flex flex-col lg:border-l`}>
          <h2 className="text-[15px] leading-6">Right now</h2>
          <dl className="mt-2 divide-y divide-line text-[14px] leading-5">
            {[['Saved, not sent yet', data.saved, 'saved'], ['Waiting for an answer', data.waiting, 'applied'], ['Rejected', data.rejected, 'rejected']].map(([name, n, stage]) => <div key={name} className="flex items-center justify-between py-2.5"><dt className="text-soft">{name}</dt><dd className="tabular-nums">{n ? <button type="button" onClick={() => set({ view: 'list', show: stage })} className="underline decoration-edge underline-offset-4 hover:decoration-ink">{n}</button> : 0}</dd></div>)}
          </dl>
          {late.length > 0 && <button type="button" onClick={() => set({ view: 'list', job: String(late[0].id) })} className="mt-auto flex items-center gap-2.5 rounded-[12px] bg-amber-tint px-3 py-2.5 text-left text-[14px] leading-5 text-amber"><Icon path={icons.bell} className="size-4" />Ask {late.length === 1 ? late[0].company : `${late.length} companies`} again<Icon path={icons.next} className="ml-auto size-4" /></button>}
        </section>
        <section className={box}><div className="mb-1 flex items-baseline justify-between"><h2 className="text-[15px] leading-6">The last 12 weeks</h2></div><Weeks weeks={data.weeks} /></section>
        <section className={`${box} lg:border-l`}>
          <h2 className="text-[15px] leading-6">Where they came from</h2>
          <table className="mt-2 w-full text-[14px] leading-5 tabular-nums">
            <thead className="text-left text-[13px] text-mute"><tr><th scope="col" className="py-2 font-normal"><span className="sr-only">From</span></th><th scope="col" className="py-2 text-right font-normal">Applied</th><th scope="col" className="py-2 text-right font-normal">Answered</th><th scope="col" className="py-2 text-right font-normal">Interview</th></tr></thead>
            <tbody>{data.ways.map((w) => <tr key={w.way} className="border-t border-line"><td className="py-2.5 pr-2">{wayNames[w.way]}</td><td className="text-right">{w.applied}</td><td className="text-right">{w.answered}</td><td className="text-right">{w.interviews}</td></tr>)}</tbody>
          </table>
        </section>
      </div>
    </main>
  )
}
