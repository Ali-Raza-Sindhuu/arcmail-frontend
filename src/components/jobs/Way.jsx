import { way } from '../../lib/jobs.js'

/* The way of a job, from the email that told about it to the offer. Each station shows how many jobs stand there, and filters the list. */
export function Stations({ jobs, value, onPick }) {
  return (
    <div role="group" aria-label="Filter by stage" className="grid grid-cols-6">
      {way.map((s, i) => {
        const n = jobs.filter((j) => j.status === s.id).length
        const on = value === s.id
        return (
          <button key={s.id} type="button" aria-pressed={on} onClick={() => onPick(on ? null : s.id)} className="group/stop relative min-w-0 text-center">
            {i > 0 && <span aria-hidden="true" className="absolute top-[17px] right-[calc(50%+22px)] left-[calc(-50%+22px)] h-[1.5px] bg-[#cccccc]" />}
            <span className={`mx-auto grid h-9 w-10 place-items-center rounded-[11px] text-[14px] font-medium tabular-nums transition-[background-color,color,box-shadow] ${on ? 'bg-ink text-white' : n ? 'border border-edge bg-paper group-hover/stop:border-ink' : 'border border-[#cccccc] text-mute group-hover/stop:border-ink'}`}>{n}</span>
            <span className={`mt-1.5 block truncate text-[12px] leading-4 max-[360px]:text-[11px] max-[360px]:tracking-[-0.03em] ${on ? 'font-medium' : 'text-mute'}`}>{s.name}</span>
          </button>
        )
      })}
    </div>
  )
}

/* The same way for one job. The black ring shows where it stands. */
export default function Way({ job }) {
  const at = way.findIndex((s) => s.id === job.status)
  return (
    <ol aria-label="Where this job stands" className="mt-5 grid grid-cols-6 text-center">
      {way.map((s, i) => {
        const here = i === at
        return (
          <li key={s.id} aria-current={here ? 'step' : undefined} className="relative min-w-0">
            {i > 0 && <span aria-hidden="true" className={`absolute top-[7px] right-[calc(50%+13px)] left-[calc(-50%+13px)] h-[1.5px] ${i <= at ? 'bg-ink' : 'bg-edge'}`} />}
            <span aria-hidden="true" className={`mx-auto block size-4 rounded-full border-[1.5px] ${here ? 'border-ink bg-ink ring-1 ring-ink ring-offset-2' : i < at ? 'border-ink bg-ink' : 'border-edge bg-paper'}`} />
            <span className={`mt-2 block truncate text-[12px] leading-4 max-[360px]:text-[11px] max-[360px]:tracking-[-0.03em] sm:text-[13px] ${here ? 'font-medium' : 'text-mute'}`}>{s.name}</span>
          </li>
        )
      })}
    </ol>
  )
}
