/* The mark of the dashboard: the A of ARCMAIL, with the flap of an envelope as its bar. The tab icon (lib/favicon.js) shows the same.
   While something loads, the A is drawn and the flap opens and closes. Its movement is in index.css. */
export function Mark({ className = 'size-4', width = 3 }) {
  return (
    <svg viewBox="0 0 32 32" className={`loader shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path pathLength="1" className="loader-a" d="M7 25 16 7l9 18" />
      <path pathLength="1" className="loader-flap" d="M11 18l5 4 5-4" />
    </svg>
  )
}

/* The mark in a line of text. The words beside it say what is going on. */
export const Working = ({ className = 'size-[18px]' }) => <Mark width={3.2} className={className} />

/* In the middle of a page or a window. It waits a moment, so nothing flashes when a page is there at once. */
export default function Loader({ children, now = false, className = 'min-h-0 flex-1' }) {
  return (
    <div role="status" className={`grid place-items-center p-8 text-center ${now ? '' : 'loader-late'} ${className}`}>
      <div>
        <span className="relative mx-auto grid size-14 place-items-center rounded-[17px] bg-ink text-white shadow-float"><Mark className="size-9" width={2.6} /></span>
        <span aria-hidden="true" className="mx-auto mt-5 block h-[3px] w-14 overflow-hidden rounded-full bg-ink/10"><span className="loader-line block h-full w-1/2 rounded-full bg-ink" /></span>
        <p className={children ? 'mt-3 text-[13px] leading-5 text-mute' : 'sr-only'}>{children ?? 'Loading'}</p>
      </div>
    </div>
  )
}
