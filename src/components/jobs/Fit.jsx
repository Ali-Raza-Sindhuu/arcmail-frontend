import { count, listed } from '../../lib/inbox.js'
import { nameOfType } from '../../lib/jobs.js'
import { useApp } from '../../lib/store.jsx'
import { quiet } from '../app/parts.jsx'
import { Icon, icons } from '../ui.jsx'

const fills = { yes: 'border-ink bg-ink', partly: 'border-ink bg-[linear-gradient(to_top,#0f0f0f_50%,transparent_50%)]', no: 'border-[#a8a8a8]' }
const said = { yes: 'You have it', partly: 'You have a part of it', no: 'Not in your profile' }

/* One bar for each thing the job asks for. Full is met, half is met in part, empty is missing. Low bars are only a plus. */
export function FitBars({ fit, tall = 18, className = '' }) {
  return (
    <span aria-hidden="true" className={`flex items-end gap-[3px] ${className}`}>
      {fit.bars.map((n) => <span key={n.need} style={{ height: n.kind === 'nice' ? tall * 0.55 : tall }} className={`w-[6px] rounded-[2px] border-[1.5px] ${fills[n.fit]}`} />)}
    </span>
  )
}

function Need({ need, canAdd }) {
  const { addSkill } = useApp()
  const own = need.proof && need.proof.toLowerCase() === need.need.toLowerCase()
  return (
    <li className="flex gap-3 py-2.5">
      <span aria-hidden="true" className={`mt-[3px] size-3.5 shrink-0 rounded-[4px] border-[1.5px] ${need.fit ? fills[need.fit] : 'border-edge bg-page'}`} />
      <div className="min-w-0 flex-1 text-[14px] leading-5">
        <p className="font-medium break-words">{need.need}</p>
        {need.fit && <p className="text-[13px] leading-[19px] text-pretty text-mute"><span className="sr-only">{said[need.fit]}. </span>{need.fit === 'no' ? 'Not in your profile' : <>{need.why && <span className="text-soft">{need.why} </span>}{own ? 'It is in your profile' : `Your profile says: ${need.proof}`}</>}</p>}
      </div>
      {canAdd && need.fit && need.fit !== 'yes' && need.need.length <= 60 && <button type="button" onClick={() => addSkill(need.need)} aria-label={`I have this: ${need.need}`} title="Adds it to your profile" className="shrink-0 self-start text-[13px] leading-5 font-medium text-mute underline decoration-edge underline-offset-4 transition-colors hover:text-ink hover:decoration-ink">I have this</button>}
    </li>
  )
}

/* What the user looks for, next to what the job offers. */
function Wishes({ wishes }) {
  if (!wishes.length) return null
  const good = wishes.filter((w) => w.met).map((w) => nameOfType[w.says] ?? w.says)
  const bad = wishes.filter((w) => !w.met).map((w) => nameOfType[w.says] ?? w.says)
  return (
    <p className="mt-3 border-t border-line pt-3 text-[14px] leading-[21px] text-soft">
      {good.length > 0 && <>{listed(good)}: just what you look for. </>}{bad.length > 0 && <>{listed(bad)}: not on your wish list.</>}
    </p>
  )
}

/* How the job and the user go together. Every line can be checked, because it names what the profile says. */
export default function Fit({ job, onProfile, onAd }) {
  const { profile, step, matchJobs } = useApp()
  const { fit, needs } = job
  if (!needs.length) {
    return (
      <section className="mt-6 rounded-[18px] border border-dashed border-edge p-4">
        <h3 className="text-[15px] font-normal tracking-[-0.015em]">I do not know what they ask for</h3>
        <p className="mt-1.5 text-[14px] leading-[21px] text-pretty text-mute">The email does not say it. I never open links from emails by myself, because they can be traps. Open the ad, copy its text and give it to me.</p>
        <button type="button" onClick={onAd} className={`mt-4 ${quiet}`}><Icon path={icons.copy} />Paste the job ad</button>
      </section>
    )
  }
  const need = needs.filter((n) => n.kind !== 'nice')
  const plus = needs.filter((n) => n.kind === 'nice')
  return (
    <section className="mt-6">
      {fit ? (
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div>
            <h3 className="text-[15px] font-normal tracking-[-0.015em]">{fit.score === null ? 'How it fits' : fit.words}</h3>
            <p className="mt-0.5 text-[14px] leading-[21px] text-mute">You show {fit.met} of {count(needs.length, 'thing')}{fit.partly > 0 && `, and ${fit.partly} in part`}.</p>
          </div>
          <div className="flex items-end gap-4"><FitBars fit={fit} tall={24} />{fit.score !== null && <span className="text-[24px] leading-7 tracking-[-0.03em] tabular-nums">{fit.score}<span className="ml-1 text-[15px] tracking-normal text-mute">%</span></span>}</div>
        </div>
      ) : (
        <div className="rounded-[18px] bg-page p-4">
          <h3 className="text-[15px] font-normal tracking-[-0.015em]">{profile ? 'Not compared yet' : 'Does it fit you?'}</h3>
          <p className="mt-1 text-[14px] leading-[21px] text-pretty text-mute">{profile ? 'I can compare it with your profile now.' : 'Tell me once what you can do. Then I compare every job with it, line by line.'}</p>
          {profile ? <button type="button" disabled={Boolean(step)} onClick={matchJobs} className={`mt-4 ${quiet}`}><Icon path={icons.refresh} />Compare now</button> : <button type="button" onClick={onProfile} className={`mt-4 ${quiet}`}><Icon path={icons.person} />Add your profile</button>}
        </div>
      )}
      {fit?.outdated && !step && <p className="mt-3 text-[13px] leading-[18px] text-mute">Your profile has changed since then. <button type="button" onClick={matchJobs} className="font-medium text-ink underline underline-offset-4">Compare again</button></p>}
      <div className={`mt-4 grid gap-x-8 ${plus.length ? 'xl:grid-cols-2' : ''}`}>
        {need.length > 0 && <div className="min-w-0"><h4 className="border-b border-line pb-2 text-[13px] text-mute">They ask for</h4><ul className="divide-y divide-line">{need.map((n) => <Need key={n.need} need={n} canAdd={Boolean(profile)} />)}</ul></div>}
        {plus.length > 0 && <div className="min-w-0 max-xl:mt-4"><h4 className="border-b border-line pb-2 text-[13px] text-mute">A plus</h4><ul className="divide-y divide-line">{plus.map((n) => <Need key={n.need} need={n} canAdd={Boolean(profile)} />)}</ul></div>}
      </div>
      <Wishes wishes={job.wishes} />
    </section>
  )
}
