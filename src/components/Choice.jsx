import { Link } from 'react-router-dom'

/* A few choices side by side, with a white pill that slides to the picked one.
   An option is [key, name], or [key, name, address] if it leads to another page. */
export default function Choice({ label, options, value, onPick, ground = 'bg-page', className = '' }) {
  const at = options.findIndex(([key]) => key === value)
  return (
    <div role="group" aria-label={label} className={`relative grid auto-cols-fr grid-flow-col rounded-full p-1 text-[max(0.95rem,13px)] font-medium ${ground} ${className}`}>
      <span aria-hidden="true" className={`absolute inset-y-1 left-1 rounded-full bg-paper shadow-[0_1px_3px_rgb(15_15_15/0.14)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${at < 0 ? 'hidden' : ''}`} style={{ width: `calc((100% - 0.5rem) / ${options.length})`, transform: `translateX(${at * 100}%)` }} />
      {options.map(([key, name, to]) => {
        const look = `relative flex h-9 items-center justify-center rounded-full px-4 whitespace-nowrap transition-colors duration-300 lg:h-[max(2.3rem,32px)] ${key === value ? 'text-ink' : 'text-mute hover:text-ink'}`
        return to
          ? <Link key={key} to={to} aria-current={key === value ? 'page' : undefined} className={look}>{name}</Link>
          : <button key={key} type="button" aria-pressed={key === value} onClick={() => onPick(key)} className={look}>{name}</button>
      })}
    </div>
  )
}
