/* Pieces shared by the signed-in pages. Sizes are in px here, so text stays the same on every screen. */
export const primary = 'inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-4 text-[14px] font-medium text-white transition-colors hover:bg-[#2b2b2b] disabled:opacity-40'
export const quiet = 'inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-edge bg-paper px-4 text-[14px] font-medium transition-colors hover:border-ink disabled:opacity-40'
export const card = 'min-w-0 rounded-[20px] bg-paper p-5 shadow-[0_1px_2px_rgb(15_15_15/0.05)]'

export function Chip({ name, count, active, onClick, children }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className={`flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-[13px] transition-colors ${active ? 'border-ink bg-ink font-medium text-white' : 'border-line bg-paper text-soft hover:border-[#8a8a86] hover:text-ink'}`}>
      {children}{name}<span className={`tabular-nums ${active ? '' : 'text-mute'}`}>{count}</span>
    </button>
  )
}

export function Search({ value, onChange, label }) {
  return (
    <label className="relative w-1/2 max-w-64">
      <span className="sr-only">{label}</span>
      <svg viewBox="0 0 24 24" className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4 4" /></svg>
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} className="h-10 w-full rounded-full border border-line bg-paper pr-3 pl-9 text-[14px] outline-none placeholder:text-mute hover:border-[#8a8a86] focus:border-ink max-lg:text-base" />
    </label>
  )
}

export function Progress({ step, label }) {
  if (!step?.total || !['understand', 'jobs_read'].includes(step.step)) return null
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={step.total} aria-valuenow={step.done} className="mt-4 h-1.5 overflow-hidden rounded-full bg-well">
      <div className="h-full rounded-full bg-[#e8621c] transition-[width] duration-500" style={{ width: `${(step.done / step.total) * 100}%` }} />
    </div>
  )
}
