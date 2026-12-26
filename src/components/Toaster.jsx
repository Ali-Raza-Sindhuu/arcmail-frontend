/* Short messages in the corner, for success, errors, warnings and news.
   Based on https://21st.dev/@arunachalam/components/toast, in ARCMAIL's own colors. */
import { CircleCheckBig, CircleExclamationPoint, Info, TriangleExclamationPoint, X } from 'lucide-react'
import { motion } from 'motion/react'
import { Toaster as Stack, toast } from 'sonner'
import { ease } from './motion.jsx'

const looks = {
  default: { Icon: Info, tone: 'text-ink', border: 'border-line', hover: 'hover:bg-page' },
  success: { Icon: CircleCheckBig, tone: 'text-green', border: 'border-green/50', hover: 'hover:bg-green-tint' },
  error: { Icon: CircleExclamationPoint, tone: 'text-red', border: 'border-red/50', hover: 'hover:bg-red-tint' },
  warning: { Icon: TriangleExclamationPoint, tone: 'text-amber', border: 'border-amber/50', hover: 'hover:bg-amber-tint' },
}

function Card({ id, variant, title, message, action }) {
  const { Icon, tone, border, hover } = looks[variant]
  const close = () => toast.dismiss(id)
  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.3, ease }}
      className={`h-full overflow-hidden rounded-[16px] border bg-paper shadow-float ${border}`}
    >
      {/* Behind another toast only the edge shows, so half a line of text does not look out. */}
      <div className="flex items-center gap-2 p-3 transition-opacity group-data-[expanded=false]:group-data-[front=false]:opacity-0">
        <div className="flex min-w-0 flex-1 gap-2">
          <Icon className={`mt-px size-[18px] shrink-0 ${tone}`} />
          <div className="min-w-0">
            <p className={`text-[14px] leading-5 font-medium ${tone}`}>{title}</p>
            {/* Beside a button it is often an email subject, where two lines are enough. Anything else is never cut. */}
            {message && <p className={`mt-0.5 text-[13px] leading-[18px] text-pretty text-mute ${action ? 'line-clamp-2' : ''}`}>{message}</p>}
          </div>
        </div>
        {action && <button type="button" onClick={() => { close(); action.onClick() }} className={`h-8 shrink-0 rounded-full border border-current px-3 text-[13px] font-medium transition-colors ${tone} ${hover}`}>{action.label}</button>}
        <button type="button" aria-label="Close" onClick={close} className="grid size-7 shrink-0 place-items-center rounded-full text-mute transition-colors hover:bg-page hover:text-ink"><X className="size-3.5" /></button>
      </div>
    </motion.div>
  )
}

/* `variant` is default, success, error or warning; `action` is { label, onClick }.
   A toast leaves by itself, later if there is something to press or to fix. With `stay` it waits to be closed.
   A new toast with the same `id` takes the place of the old one. */
export function notify({ variant = 'default', stay = false, id, onClose, ...content }) {
  const slow = content.action || variant === 'error' || variant === 'warning'
  const duration = stay ? Infinity : slow ? 10_000 : 5000
  toast.custom((id) => <Card id={id} variant={variant} {...content} />, { id, duration, onDismiss: onClose })
}

/* Closes the toast with this id, or all of them. */
export const clearToasts = (id) => toast.dismiss(id)

export default function Toaster({ position = 'bottom-right' }) {
  return <Stack position={position} toastOptions={{ className: 'group w-[356px] rounded-[16px] font-sans' }} />
}
