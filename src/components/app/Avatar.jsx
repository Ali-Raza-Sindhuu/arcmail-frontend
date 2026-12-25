import { Icon, icons } from '../ui.jsx'

/* The first letter of a name. On the dashboard all of them are gray, so the small mark for something urgent stands out:
   red with a sign is for now, a small orange dot is for soon. `heat` comes from heatOf. */
export default function Avatar({ name, heat, className = 'size-9 rounded-[10px] text-[14px]' }) {
  return (
    <span className={`relative grid shrink-0 place-items-center bg-ink/[0.08] font-medium text-soft ${className}`}>
      <span aria-hidden="true">{name.match(/[\p{L}\p{N}]/u)?.[0].toUpperCase() ?? '?'}</span>
      {heat === 'now' && <span title="Urgent" className="absolute -top-1.5 -right-1.5 grid size-[18px] place-items-center rounded-full border-2 border-paper bg-red text-white"><Icon path={icons.bang} className="size-3 [stroke-width:3.4]" /><span className="sr-only">Urgent. </span></span>}
      {heat === 'soon' && <span title="Soon" className="absolute -top-1 -right-1 size-3 rounded-full border-2 border-paper bg-[#d97a1c]"><span className="sr-only">Soon. </span></span>}
    </span>
  )
}
