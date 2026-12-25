import { useState } from 'react'
import { motion } from 'motion/react'
import { when } from '../../lib/inbox.js'
import { isBroken, tellHits } from '../../lib/rules.js'
import { useApp } from '../../lib/store.jsx'
import Popover, { Option } from '../app/Popover.jsx'
import { Switch, primary, quiet } from '../app/parts.jsx'
import { ease } from '../motion.jsx'
import { Icon, icons } from '../ui.jsx'
import Track from './Track.jsx'

/* One rule of the user, with a switch. `first` cannot move up any more. */
export default function RuleRow({ rule, first, onSwitch, onEdit, onUp, onRemove }) {
  const { shelf } = useApp()
  const [asking, setAsking] = useState(false)
  const broken = isBroken(rule, shelf)
  return (
    <motion.li layout initial={{ opacity: 0, y: 16 }} animate="rest" whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} whileHover="go" exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.35, ease }} className="relative rounded-[20px] bg-paper p-4 shadow-[0_1px_2px_rgb(15_15_15/0.06)] transition-shadow hover:shadow-float has-[[aria-expanded=true]]:z-20">
      <div className="flex items-start gap-3">
        <Switch on={rule.active} label={`${rule.name}: ${rule.active ? 'on' : 'off'}`} onChange={onSwitch} />
        <div className="min-w-0 flex-1">
          <h3 className={`truncate text-[15px] leading-6 font-normal tracking-[-0.015em] ${rule.active ? '' : 'text-mute'}`}>{rule.name}</h3>
          <p className={`text-[13px] leading-[18px] ${broken ? 'text-ink' : 'text-mute'}`}>{broken ? 'Its category is gone, so it stopped. Edit it to go on.' : rule.active ? tellHits(rule, when) : `Switched off. ${tellHits(rule, when)}`}</p>
        </div>
        <Popover label={`More for ${rule.name}`} align="right" look="grid size-9 shrink-0 place-items-center rounded-full text-mute transition-colors hover:bg-page hover:text-ink aria-expanded:bg-page aria-expanded:text-ink" button={<Icon path={icons.more} className="size-5 [stroke-width:2.6]" />}>
          {(close) => (
            <>
              <Option onClick={() => { close(); onEdit() }} icon={<Icon path={icons.pen} />}>Edit</Option>
              {!first && <Option onClick={() => { close(); onUp() }} icon={<Icon path={icons.up} />}>Move up</Option>}
              <Option onClick={() => { close(); setAsking(true) }} icon={<Icon path={icons.bin} />}>Remove</Option>
            </>
          )}
        </Popover>
      </div>
      <div className="mt-3.5"><Track rule={rule} off={!rule.active || broken} /></div>
      {asking && (
        <div role="group" aria-label={`Remove ${rule.name}`} className="mt-4 flex flex-wrap items-center gap-2 rounded-[18px] bg-page p-3.5 text-[14px] leading-5">
          <p className="mr-auto min-w-48">{rule.hits ? 'What about the emails it has changed?' : 'Remove this rule?'}</p>
          <button type="button" onClick={() => onRemove(false)} className={`${rule.hits ? quiet : primary} !h-9 !text-[13px]`}>{rule.hits ? 'Remove, leave them as they are' : 'Remove'}</button>
          {rule.hits > 0 && <button type="button" onClick={() => onRemove(true)} className={`${primary} !h-9 !text-[13px]`}>Remove and undo everything</button>}
          <button type="button" onClick={() => setAsking(false)} className="h-9 px-2 text-[13px] font-medium text-soft hover:text-ink">Keep it</button>
        </div>
      )}
    </motion.li>
  )
}
