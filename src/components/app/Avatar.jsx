/* The first letter of a name. On the dashboard all of them are gray. */
export default function Avatar({ name, className = 'size-9 rounded-[10px] text-[14px]' }) {
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center bg-ink/[0.08] font-medium text-soft ${className}`}>{name.match(/[\p{L}\p{N}]/u)?.[0].toUpperCase() ?? '?'}</span>
}
