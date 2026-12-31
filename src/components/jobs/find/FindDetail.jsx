import { useEffect, useMemo, useState } from 'react'
import { api } from '../../../lib/api.js'
import { boardNames, findQuote, questionFor } from '../../../lib/finds.js'
import { useApp } from '../../../lib/store.jsx'
import Avatar from '../../app/Avatar.jsx'
import { Back } from '../../app/Open.jsx'
import { bar, primary, quiet } from '../../app/parts.jsx'
import { Lines } from '../CvPaper.jsx'
import { Icon, icons } from '../../ui.jsx'
import { notify } from '../../Toaster.jsx'
import Ad from './Ad.jsx'
import Proof from './Proof.jsx'
import Specs, { KeyFacts } from './Specs.jsx'

const tool = 'grid size-9 shrink-0 place-items-center rounded-[10px] text-soft transition-colors hover:bg-page hover:text-ink'
// Ads that were open already. They do not change while somebody reads.
const kept = new Map()

export function useAd(id) {
  const [ad, setAd] = useState(() => kept.get(id) ?? null)
  const [problem, setProblem] = useState('')
  useEffect(() => {
    if (!id || kept.has(id)) return
    let here = true
    api(`/finds/${id}`).then((ad) => { kept.set(id, ad); if (here) setAd(ad) }, (error) => here && setProblem(error.message))
    return () => { here = false }
  }, [id])
  return [ad, problem]
}

/* One open job: first if the user may apply at all, then every fact, then the ad in its own words. */
export default function FindDetail({ find, onBack, onJob }) {
  const { keepFind } = useApp()
  const [ad, problem] = useAd(find.id)
  const [jump, setJump] = useState(null)
  // The user has gone to the company's form. Only they know if they sent it.
  const [went, setWent] = useState(false)
  const sections = useMemo(() => ad?.sections ?? [], [ad])
  const mine = Boolean(find.job_id) && !find.hidden
  const ask = async () => {
    const copied = await navigator.clipboard.writeText(questionFor(find)).then(() => true, () => false)
    notify(copied ? { variant: 'success', title: 'Question copied', message: 'Send it to somebody who works there.' } : { variant: 'error', title: 'Your browser did not copy it' })
  }
  return (
    <article className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className={bar}>
        <Back onBack={onBack} />
        <span className="flex min-w-0 items-center gap-2 text-[13px] text-mute max-lg:hidden"><Icon path={icons.globe} className="size-4 shrink-0" /><span className="truncate">{boardNames[find.way]}{ad?.key && `, job ${ad.key.length > 14 ? `${ad.key.slice(0, 8)}…` : ad.key}`}</span></span>
        <button type="button" onClick={() => keepFind(find, 'passed')} aria-label="Not for me" title="Not for me" className={`ml-auto ${tool}`}><Icon path={icons.hide} /></button>
        <a href={find.url} target="_blank" rel="noopener noreferrer" aria-label="Open the ad" title="Open the ad" className={tool}><Icon path={icons.open} /></a>
      </div>
      <div className="relative @container min-h-0 flex-1 overflow-y-auto px-5 pt-6 pb-28 lg:px-8">
        <div className="flex items-start gap-3.5">
          <Avatar name={find.company} className="size-11 rounded-[13px] text-[17px]" />
          <div className="min-w-0 flex-1">
            <h2 className="text-[20px] leading-7 font-normal tracking-[-0.035em] text-balance">{find.title}</h2>
            <p className="text-[14px] leading-[21px] text-mute">{find.company}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {went && !mine ? (
            <><span className="mr-1 text-[14px]">Did you apply?</span><button type="button" onClick={() => { setWent(false); keepFind(find, 'applied') }} className={primary}><Icon path={icons.check} />Yes</button><button type="button" onClick={() => { setWent(false); keepFind(find, 'saved') }} className={quiet}>Not yet, save it</button></>
          ) : (
            <>
              {mine ? <button type="button" disabled={find.job_id < 0} onClick={() => onJob(find.job_id)} className={primary}><Icon path={icons.board} />In your jobs</button> : <button type="button" onClick={() => keepFind(find)} className={primary}><Icon path={icons.mark} />Save</button>}
              <a href={find.apply_url} target="_blank" rel="noopener noreferrer" onClick={() => setWent(true)} className={quiet}><Icon path={icons.open} />Open their form</a>
            </>
          )}
        </div>
        <KeyFacts post={find} />
        <Proof reach={find.reach} canShow={(p) => p.at === 'text' && Boolean(findQuote(sections, p.quote))} onShow={(p) => setJump({ quote: p.quote })}>
          {find.reach.verdict === 'ask' && <button type="button" onClick={ask} className={`mt-4 ${quiet} !h-9 !text-[13px]`}><Icon path={icons.copy} />Copy a question for them</button>}
        </Proof>
        <Specs post={find} />
        {ad ? <div className="mt-2"><Ad sections={sections} skills={find.skills} jump={jump} /></div> : problem ? <p role="alert" className="mt-6 text-[14px] text-mute">{problem}</p> : <div aria-label="Loading" className="mt-8 space-y-3"><Lines widths={['34%', '92%', '86%', '61%', '90%', '72%']} /></div>}
      </div>
    </article>
  )
}
