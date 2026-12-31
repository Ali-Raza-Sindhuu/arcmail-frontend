import { stageById } from '../../lib/jobs.js'
import { useApp } from '../../lib/store.jsx'
import { Icon, icons } from '../ui.jsx'

/* What waits for the user at one job, in a word or two. Nothing if nothing does. */
export function signOf(job, making) {
  const { application, suggestion } = job
  return making[job.id] && !application ? ['Preparing', icons.pen, 'animate-pulse'] : application?.ready ? ['Ready', icons.send] : application?.toSend ? ['Send it', icons.send]
    : suggestion ? [`${stageById[suggestion.to].name}?`, icons.mail] : job.follow_up?.now ? ['Ask again', icons.bell, 'soon'] : null
}

export default function Sign({ job }) {
  const { making } = useApp()
  const sign = signOf(job, making)
  if (!sign) return null
  const [name, icon, how = ''] = sign
  return <span className={`inline-flex shrink-0 items-center gap-1 rounded-[8px] px-2 py-0.5 text-[12px] leading-[18px] font-medium ${how === 'soon' ? 'bg-amber-tint text-amber' : `bg-ink/[0.09] ${how}`}`}><Icon path={icon} className="size-3" />{name}</span>
}
