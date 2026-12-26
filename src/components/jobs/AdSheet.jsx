import { useState } from 'react'
import { working } from '../../lib/steps.js'
import { useApp } from '../../lib/store.jsx'
import { field } from '../app/CategoryEditor.jsx'
import Sheet from '../app/Sheet.jsx'
import { primary } from '../app/parts.jsx'

/* The user brings the ad, so the agent never has to open a link from an email. */
export default function AdSheet({ job, onClose, onRead }) {
  const { readAd, step, user } = useApp()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const read = async (e) => {
    e.preventDefault()
    setBusy(true)
    const id = await readAd(text, job?.id)
    setBusy(false)
    if (id) onRead(id)
  }
  return (
    <Sheet
      title={job ? `The ad for ${job.title}` : 'Add a job'} onClose={onClose}
      footer={<><p role="status" className="min-w-0 flex-1 text-[13px] leading-[18px] text-mute">{busy && step ? working(step, user.gmail) : ''}</p><button type="submit" form="ad" disabled={busy || Boolean(step) || text.trim().length < 80} className={primary}>{busy ? 'Reading' : 'Read it'}</button></>}
    >
      <form id="ad" onSubmit={read} className="flex min-h-0 flex-1 flex-col px-6 pt-1 pb-6 text-[14px]">
        <p className="text-[14px] leading-[21px] text-pretty text-mute">Open the ad, copy all of its text and paste it here. I find the requirements, the last day to apply and the rest{job ? '.' : ', and compare it with your profile.'}</p>
        <label className="mt-4 flex min-h-0 flex-1 flex-col font-medium">Text of the ad
          <textarea required data-first maxLength={20000} value={text} disabled={busy} onChange={(e) => setText(e.target.value)} placeholder="We are looking for a Frontend Engineer. You will build" className={`mt-1.5 min-h-40 flex-1 resize-none py-3 leading-6 font-normal disabled:text-mute ${field}`} />
        </label>
        <p className="mt-3 text-[13px] leading-[18px] text-mute">The text goes to OpenAI or Groq, the AI services. ARCMAIL keeps the facts, not the text.</p>
      </form>
    </Sheet>
  )
}
