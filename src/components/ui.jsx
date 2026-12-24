/* Sized and rounded through `className`. */
export function LogoTile({ className = '' }) {
  return (
    <span className={`grid shrink-0 place-items-center bg-ink ${className}`}>
      <svg viewBox="0 0 32 32" className="size-3/5" fill="none" stroke="#fff" strokeWidth="3" aria-hidden="true"><path d="M8 24 16 7l8 17M11 18h10" /></svg>
    </span>
  )
}

export function Icon({ path, className = 'size-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
  )
}

export const icons = {
  home: 'M4 11l8-6.5 8 6.5V20h-5.5v-5.5h-5V20H4z',
  inbox: 'M4 13h4l1.5 3h5L16 13h4M4 13 6.5 5h11L20 13v6H4z',
  jobs: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16M12 12v2',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l4 4',
  back: 'M14 6l-6 6 6 6',
  next: 'M10 6l6 6-6 6',
  out: 'M14 5h5v14h-5M4 12h10M10.5 8.5 14 12l-3.5 3.5',
  clock: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 8v4.5l3 1.5',
  alert: 'M12 4 21 19.5H3zM12 10v4.5M12 17v.1',
  list: 'M4 7l1.5 1.5L8 6M4 13l1.5 1.5L8 12M4 19l1.5 1.5L8 18M11 7.5h9M11 13.5h9M11 19.5h9',
  spark: 'M10 4l1.8 5.2L17 11l-5.2 1.8L10 18l-1.8-5.2L3 11l5.2-1.8zM18 15l.9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9z',
  copy: 'M9 9h11v11H9zM15 9V4H4v11h5',
  pin: 'M12 21s7-6 7-11.5a7 7 0 0 0-14 0C5 15 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  coin: 'M4 7h16v10H4zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM7 12h.1M17 12h.1',
  laptop: 'M6 6h12v9H6zM3 18.5h18',
  open: 'M14 5h5v5M19 5l-8 8M17 14v5H5V7h5',
  bin: 'M5 7h14M10 7V4.5h4V7M7 7l1 12.5h8L17 7M10.5 11v5M13.5 11v5',
  refresh: 'M19 12a7 7 0 1 1-2.2-5.1M19 4v4h-4',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  plus: 'M12 6v12M6 12h12',
  send: 'M12 19V5M6 11l6-6 6 6',
}

const tints = ['bg-[#fde3cd] text-[#8a3f05]', 'bg-[#fbdbe8] text-[#94205a]', 'bg-violet-tint text-violet', 'bg-green-tint text-green', 'bg-[#dfe7fb] text-[#2b4ba3]', 'bg-well text-soft']

/* The first letter of a name on a color that always stays the same for that name. */
export function Avatar({ name, className = 'size-9 rounded-[10px] text-[14px]' }) {
  const sum = [...name].reduce((n, c) => n + c.codePointAt(0), 0)
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center font-semibold ${tints[sum % tints.length]} ${className}`}>{name.match(/[\p{L}\p{N}]/u)?.[0].toUpperCase() ?? '?'}</span>
}

export function GmailMark({ className = 'size-5' }) {
  return (
    <svg viewBox="0 0 48 36" className={`shrink-0 ${className}`} aria-hidden="true">
      <path fill="#4285F4" d="M3.3 36h7.6V17.5L0 9.3v23.4C0 34.5 1.5 36 3.3 36z" />
      <path fill="#34A853" d="M37.1 36h7.6c1.8 0 3.3-1.5 3.3-3.3V9.3l-10.9 8.2z" />
      <path fill="#FBBC04" d="M37.1 3.3v14.2L48 9.3V4.9C48 .9 43.4-1.4 40.1 1z" />
      <path fill="#EA4335" d="M10.9 17.5V3.3L24 13.1 37.1 3.3v14.2L24 27.3z" />
      <path fill="#C5221F" d="M0 4.9v4.4l10.9 8.2V3.3L7.9 1C4.6-1.4 0 .9 0 4.9z" />
    </svg>
  )
}
