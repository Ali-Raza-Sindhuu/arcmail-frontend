import { useState } from 'react'
import { useApp } from '../../lib/store.jsx'
import Sheet from '../app/Sheet.jsx'
import { primary, quiet } from '../app/parts.jsx'
import { Icon, icons } from '../ui.jsx'
import ProfileForm, { emptyProfile, tidyProfile } from './ProfileForm.jsx'

export default function ProfileSheet({ onClose }) {
  const { profile, saveProfile, removeProfile } = useApp()
  const [value, setValue] = useState(() => (profile ? { about: profile.about, wishes: profile.wishes } : emptyProfile))
  const [busy, setBusy] = useState(false)
  const [asking, setAsking] = useState(false)
  const run = async (task) => {
    setBusy(true)
    const done = await task()
    setBusy(false)
    if (done) onClose()
  }
  const body = tidyProfile(value)
  const empty = !body.about.skills.length && !body.about.experience.length && !body.about.education.length
  return (
    <Sheet title="Your profile" onClose={onClose} footer={<button type="button" disabled={busy || empty} onClick={() => run(() => saveProfile(body))} className={primary}>{busy ? 'Saving' : 'Save'}</button>}>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-1 pb-8">
        <ProfileForm value={value} onChange={setValue} />
        {profile && (
          <div className="mt-6 border-t border-line pt-5 text-[14px]">
            {asking ? <div className="flex flex-wrap items-center gap-2"><span className="mr-2 text-soft">Delete it, with all comparisons?</span><button type="button" disabled={busy} onClick={() => run(removeProfile)} className={primary}>Delete</button><button type="button" onClick={() => setAsking(false)} className={quiet}>Keep</button></div>
              : <button type="button" onClick={() => setAsking(true)} className="flex items-center gap-2 font-medium text-ink underline-offset-4 hover:underline"><Icon path={icons.bin} />Delete my profile</button>}
          </div>
        )}
      </div>
    </Sheet>
  )
}
