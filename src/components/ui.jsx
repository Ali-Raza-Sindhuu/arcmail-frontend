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
  close: 'M6 6l12 12M18 6 6 18',
  down: 'M7 10l5 5 5-5',
  shield: 'M12 3.5 19 6v5.5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2.2 2.2L15.2 10',
  rank: 'M5 19v-5M12 19V9.5M19 19V5',
  pen: 'M5 19l1-4L16.5 4.5l3 3L9 18zM14 7l3 3',
  person: 'M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM5 20c.5-4 3.5-5.5 7-5.5s6.5 1.5 7 5.5',
  folder: 'M4 6h6l2 2.5h8V19H4z',
  more: 'M6 12h.01M12 12h.01M18 12h.01',
  calendar: 'M5 6h14v14H5zM5 10.5h14M9 3.5V8M15 3.5V8',
  pulse: 'M3.5 12.5h4l2.5-7 4 13 2.5-6h4',
  reply: 'M10 7 5 12l5 5M5 12h8.5a5.5 5.5 0 0 1 5.5 5.5V19',
  rules: 'M7.5 6.5a2 2 0 1 0-4 0 2 2 0 0 0 4 0zM7.5 6.5H12a3 3 0 0 1 3 3v5a3 3 0 0 0 3 3h2.5M18 15l2.5 2.5L18 20',
  text: 'M5 7h14M5 12h9M5 17h12',
  bell: 'M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 21h4',
  up: 'M12 19V5M6 11l6-6 6 6',
  chat: 'M4 5.5h16V17h-9l-4 3.5V17H4z',
  sliders: 'M4 8h9M18 8h2M4 16h2M11 16h9M15.5 10.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8.5 18.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  bang: 'M12 5.5v8M12 18v.1',
  board: 'M4 5h4.5v14H4zM11 5h4.5v9H11zM18 5h2.5v6H18z',
  file: 'M6.5 3.5H14l4 4v13H6.5zM14 3.5v4h4M9.5 12.5H15M9.5 16H15',
  phone: 'M6 4h3.5l1.5 4.5-2 1.5a11 11 0 0 0 5 5l1.5-2 4.5 1.5V18a2 2 0 0 1-2.2 2C10.5 19.3 4.7 13.5 4 6.2A2 2 0 0 1 6 4z',
  globe: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM4 12h16M12 4c2.5 2.3 3.5 5 3.5 8s-1 5.7-3.5 8c-2.5-2.3-3.5-5-3.5-8s1-5.7 3.5-8z',
  hide: 'M4 4l16 16M9.5 5.8A9.5 9.5 0 0 1 12 5.5c5 0 8 4.5 9 6.5a15 15 0 0 1-2.7 3.7M6 7.5A15 15 0 0 0 3 12c1 2 4 6.5 9 6.5a9 9 0 0 0 4-.9M10 10.2a2.8 2.8 0 0 0 3.9 3.9',
  ask: 'M9 9.5a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 17.5v.1',
  mark: 'M7 4.5h10V20l-5-3.5L7 20z',
  save: 'M12 4.5V15M7.5 11l4.5 4.5 4.5-4.5M5 19.5h14',
}

const tints = ['bg-[#fde3cd] text-[#8a3f05]', 'bg-[#fbdbe8] text-[#94205a]', 'bg-violet-tint text-violet', 'bg-green-tint text-green', 'bg-[#dfe7fb] text-[#2b4ba3]', 'bg-well text-soft']

/* The first letter of a name, always in the same color. The dashboard has its own one without color. */
export function Avatar({ name, className = 'size-9 rounded-[10px] text-[14px]' }) {
  const sum = [...name].reduce((n, c) => n + c.codePointAt(0), 0)
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center font-semibold ${tints[sum % tints.length]} ${className}`}>{name.match(/[\p{L}\p{N}]/u)?.[0].toUpperCase() ?? '?'}</span>
}

export function DriveMark({ className = 'size-4' }) {
  return (
    <svg viewBox="0 0 87.3 78" className={`shrink-0 ${className}`} aria-hidden="true">
      <path fill="#0066DA" d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3L27.5 53H0c0 1.55.4 3.1 1.2 4.5z" />
      <path fill="#00AC47" d="M43.65 25 29.9 1.2c-1.35.8-2.5 1.9-3.3 3.3L1.2 48.5C.4 49.9 0 51.45 0 53h27.5z" />
      <path fill="#EA4335" d="M73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5H59.8l5.85 11.5z" />
      <path fill="#00832D" d="M43.65 25 57.4 1.2C56.05.4 54.5 0 52.9 0H34.4c-1.6 0-3.15.45-4.5 1.2z" />
      <path fill="#2684FC" d="M59.8 53H27.5L13.75 76.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" />
      <path fill="#FFBA00" d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3L43.65 25 59.8 53h27.45c0-1.55-.4-3.1-1.2-4.5z" />
    </svg>
  )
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
