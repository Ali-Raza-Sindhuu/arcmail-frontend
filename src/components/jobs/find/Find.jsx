import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { describeFind, kinds, levels, pickFinds, sorts } from '../../../lib/finds.js'
import { count, when } from '../../../lib/inbox.js'
import { working } from '../../../lib/steps.js'
import { useApp } from '../../../lib/store.jsx'
import Avatar from '../../app/Avatar.jsx'
import Popover, { Option } from '../../app/Popover.jsx'
import { Progress, Search } from '../../app/parts.jsx'
import { Icon, icons } from '../../ui.jsx'
import { Pair } from '../Desk.jsx'
import { nameOfType } from '../../../lib/jobs.js'
import BoardsSheet from './BoardsSheet.jsx'
import FindDetail from './FindDetail.jsx'

const HOUR = 36e5
const pill = (on) => `flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] whitespace-nowrap transition-colors ${on ? 'border-ink bg-paper font-medium' : 'border-edge bg-paper text-soft hover:border-ink'}`

/* One open job. The mark at the left is about the place, because that decides everything else. */
function Row({ find, active, onClick }) {
  const facts = [find.work_type && nameOfType[find.work_type], find.years, find.salary].filter(Boolean)
  return (
    <li className="[contain-intrinsic-size:auto_5.6rem] [content-visibility:auto]">
      <button type="button" aria-current={active} onClick={onClick} className={`flex w-full items-start gap-3 rounded-[14px] px-3 py-3 text-left transition-colors ${active ? 'bg-page' : 'hover:bg-page/60'}`}>
        <Avatar name={find.company} className="size-10 rounded-[12px] text-[15px]" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] leading-5 font-medium">{find.title}</span>
          <span className="block truncate text-[13px] leading-[19px] text-mute">{find.company}{find.place && `, ${find.place}`}</span>
          {(facts.length > 0 || find.skills.length > 0) && (
            <span className="mt-1.5 flex flex-wrap gap-1 text-[12px] leading-[18px]">
              {facts.map((f) => <span key={f} className={`max-w-full truncate rounded-[7px] px-1.5 text-soft tabular-nums ${active ? 'bg-paper' : 'bg-page'}`}>{f}</span>)}
              {find.skills.length > 0 && <span title={find.skills.join(', ')} className="inline-flex max-w-full items-center gap-1 rounded-[7px] bg-ink/[0.14] px-1.5 font-medium"><Icon path={icons.check} className="size-3 [stroke-width:2.4]" /><span className="truncate">{find.skills.slice(0, 3).join(', ')}{find.skills.length > 3 && ` +${find.skills.length - 3}`}</span></span>}
            </span>
          )}
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1.5 text-[12px] leading-5 text-mute">
          <time dateTime={find.published_at ?? undefined} className={`tabular-nums ${find.fresh ? 'font-medium text-ink' : ''}`}>{find.age}</time>
          {find.job_id && <Icon path={icons.mark} className="size-4 fill-ink text-ink" />}
        </span>
      </button>
    </li>
  )
}

function Pick({ value, options, onPick, label }) {
  const [first] = options
  const at = options.find(([id]) => id === value) ?? first
  return (
    <Popover label={`${label}: ${at[1]}`} look={pill(at !== first)} button={<><span className="max-w-[9rem] truncate">{at[1]}</span><Icon path={icons.down} className="size-3.5 text-mute" /></>}>
      {(close) => options.map(([id, name, n]) => <Option key={id} active={id === at[0]} count={n} onClick={() => { close(); onPick(id) }}>{name}</Option>)}
    </Popover>
  )
}

/* What comes in while the agent goes from board to board. */
function Looking({ step, looked }) {
  const open = looked.reduce((n, b) => n + (b.yes ?? 0), 0)
  return (
    <section aria-busy="true" className="mx-1 mb-3 rounded-[16px] bg-page p-4">
      <div className="flex items-baseline justify-between gap-4 text-[14px] leading-5"><p role="status">{working(step)}</p>{looked.length > 0 && <p className="shrink-0 tabular-nums">{open} open to you</p>}</div>
      <Progress step={step} label="Boards read" className="mt-3" />
      {looked.length > 0 && <ul className="mt-3 flex flex-wrap gap-1.5 text-[12px] leading-[18px]">{looked.slice(-9).map((b) => <li key={b.company} className={`rounded-[7px] px-2 py-0.5 tabular-nums ${b.yes ? 'bg-ink/[0.12] font-medium' : 'bg-paper text-mute'}`}>{b.company} {b.failed ? 'no answer' : `${b.yes} of ${b.all}`}</li>)}</ul>}
    </section>
  )
}

/* Open jobs at the companies' own boards, sorted by the one question that comes first: may I apply from Pakistan? */
export default function Find({ params, set, onJob }) {
  const { finds, looked, step, loadFinds, lookForJobs } = useApp()
  const [query, setQuery] = useState('')
  const [want, setWant] = useState({ work: '', level: '', company: '', sort: null })
  const [boards, setBoards] = useState(false)
  // A job that was opened by its link may be missing in the list, because it is not open to the user.
  const [extra, setExtra] = useState(null)
  const asked = useRef(false)
  const list = useRef(null)
  const words = useDeferredValue(query)
  useEffect(() => {
    if (asked.current) return
    asked.current = true
    // The boards are read again when the last time was long ago.
    ;(finds ? Promise.resolve(finds) : loadFinds()).then((all) => { if (all && (!all.read_at || Date.now() - new Date(all.read_at) > 6 * HOUR)) lookForJobs(true) })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const verdict = params.get('open') === 'ask' ? 'ask' : 'yes'
  // Whoever has a profile sees first what names their skills.
  const sort = want.sort ?? (finds?.has_profile ? 'skills' : 'new')
  const all = useMemo(() => pickFinds(finds?.posts ?? [], { query: words, ...want, sort, senior: finds?.senior }), [finds, words, want, sort])
  const of = { yes: all.filter((f) => f.reach.verdict === 'yes'), ask: all.filter((f) => f.reach.verdict === 'ask') }
  const shown = of[verdict]
  const id = Number(params.get('find'))
  const picked = finds?.posts.find((f) => f.id === id) ?? (extra?.id === id ? extra : null)
  const current = picked ?? shown[0]
  const companies = useMemo(() => {
    const n = new Map()
    for (const f of finds?.posts ?? []) if (!f.hidden) n.set(f.company, (n.get(f.company) ?? 0) + 1)
    return [['', 'Any company'], ...[...n].sort((a, b) => a[0].localeCompare(b[0])).map(([name, count]) => [name, name, count])]
  }, [finds])
  const put = (part) => { setWant((now) => ({ ...now, ...part })); set({ find: null }, { replace: true }); list.current?.scrollTo(0, 0) }
  const filtered = Boolean(query || want.work || want.level || want.company)
  const looking = step?.step === 'look_read'

  return (
    <Pair
      open={Boolean(picked)}
      detail={current ? <FindDetail key={current.id} find={current} onBack={() => set({ find: null })} onJob={onJob} /> : <p className="m-auto max-w-[34ch] p-8 text-center text-[14px] leading-[21px] text-mute">{finds ? 'Pick a job' : ''}</p>}
    >
      <div className="shrink-0 px-4 pb-2 lg:px-5 lg:pt-4">
        <Search value={query} onChange={(text) => { setQuery(text); if (picked) set({ find: null }, { replace: true }) }} label="Title, skill, company or place" className="[&_input]:bg-page [&_input]:shadow-none" />
        <div className="mt-2.5 flex flex-wrap gap-1.5 max-sm:-mx-4 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-4 max-sm:[scrollbar-width:none] max-sm:*:shrink-0">
          <Pick label="Work" value={want.work} options={kinds} onPick={(work) => put({ work })} />
          <Pick label="Level" value={want.level} options={levels} onPick={(level) => put({ level })} />
          <Pick label="Company" value={want.company} options={companies} onPick={(company) => put({ company })} />
          {finds?.has_profile && <Pick label="Order" value={sort} options={sorts} onPick={(sort) => put({ sort })} />}
        </div>
        <div className="mt-3 flex items-end gap-5 border-b border-ink/10 text-[14px]">
          {[['yes', 'Open to you'], ['ask', 'Ask first']].map(([v, name]) => (
            <button key={v} type="button" aria-pressed={verdict === v} onClick={() => { set({ open: v === 'ask' ? 'ask' : null, find: null }, { replace: true }); list.current?.scrollTo(0, 0) }} className={`-mb-px flex items-center gap-2 border-b-2 pb-2 transition-colors ${verdict === v ? 'border-ink font-medium' : 'border-transparent text-mute hover:text-ink'}`}>{name}<span className="font-normal text-mute tabular-nums">{finds ? of[v].length : ''}</span></button>
          ))}
          <button type="button" onClick={() => setBoards(true)} className="ml-auto flex items-center gap-1.5 pb-2 text-[13px] text-mute transition-colors hover:text-ink"><span>{finds ? count(finds.boards.length, 'company', 'companies') : ''}{finds?.read_at && <span className="max-xl:hidden">, {when(finds.read_at)}</span>}</span><Icon path={icons.sliders} className="size-4" /></button>
        </div>
      </div>
      <div ref={list} className="relative min-h-0 flex-1 overflow-y-auto px-3 pt-2 pb-32 lg:pb-6">
        {looking && <Looking step={step} looked={looked} />}
        {!finds ? <ul aria-label="Loading" className="animate-pulse space-y-2">{Array.from({ length: 7 }, (_, i) => <li key={i} className="h-20 rounded-[14px] bg-ink/[0.04]" />)}</ul>
          : shown.length ? <ul className="space-y-0.5">{shown.map((f) => <Row key={f.id} find={f} active={current?.id === f.id} onClick={() => set({ find: String(f.id) }, { replace: Boolean(picked) })} />)}</ul>
          : !looking && <div className="py-12 text-center text-[14px] leading-[21px] text-mute"><p>{filtered ? 'No job fits all of that.' : verdict === 'ask' ? 'Nothing to ask about.' : 'No open job for you right now.'}</p>{filtered && <button type="button" onClick={() => { setQuery(''); put({ work: '', level: '', company: '' }) }} className="mt-2 font-medium text-ink underline underline-offset-4">Clear the filters</button>}</div>}
      </div>
      {boards && <BoardsSheet onClose={() => setBoards(false)} onOpen={(post) => { setBoards(false); setExtra(describeFind(post)); set({ find: String(post.id), open: null }) }} />}
    </Pair>
  )
}
