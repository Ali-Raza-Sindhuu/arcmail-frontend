import { useCallback, useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { count, when } from '../../lib/inbox.js'
import { useApp } from '../../lib/store.jsx'
import { useDraft } from '../../lib/useDraft.js'
import { field } from '../app/CategoryEditor.jsx'
import { primary, quiet } from '../app/parts.jsx'
import ProfileSheet from '../jobs/ProfileSheet.jsx'
import { notify } from '../Toaster.jsx'
import Avatar from '../app/Avatar.jsx'
import { GmailMark, Icon, icons } from '../ui.jsx'
import { Part, text } from './parts.jsx'

/* The person, and what they can do for a job. */
export function You() {
  const { user, profile, saveName, signOut } = useApp()
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const name = useDraft(user.name, async (name) => {
    if (!await saveName(name)) return
    setSaved(true)
    setTimeout(() => setSaved(false), 2200)
  }, { needed: true })
  return (
    <Part id="you" name="You" saved={saved}>
      <div className="mt-5 flex items-center gap-4">
        <Avatar name={user.name} className="size-14 shrink-0 rounded-[18px] text-[22px]" />
        <label className="min-w-0 flex-1"><span className="sr-only">Your name</span><input {...name} maxLength={100} autoComplete="name" className={`h-11 font-medium ${field}`} /></label>
      </div>
      <p className="mt-3.5 flex items-center gap-2 text-[14px] leading-5 text-soft">{user.has_google ? <GmailMark className="h-3 w-4" /> : <Icon path={icons.mail} />}<span className="min-w-0 truncate" title={user.email}>{user.email}</span></p>
      <div className="mt-5 border-t border-line pt-5">
        <h3 className="text-[15px] leading-6 font-normal tracking-[-0.015em]">Your job profile</h3>
        <p className="mt-0.5 text-[14px] leading-[21px] text-pretty text-mute">{!profile ? 'Shows which jobs fit you' : [profile.about.headline, profile.about.skills.length && count(profile.about.skills.length, 'skill')].filter(Boolean).join('. ')}</p>
        <button type="button" onClick={() => setOpen(true)} className={`mt-3.5 ${quiet}`}><Icon path={profile ? icons.pen : icons.plus} />{profile ? 'Edit my profile' : 'Make a profile'}</button>
      </div>
      {/* On wide screens it stands in the menu. */}
      <button type="button" onClick={signOut} className={`mt-4 lg:hidden ${quiet}`}><Icon path={icons.out} />Sign out</button>
      {open && <ProfileSheet onClose={() => setOpen(false)} />}
    </Part>
  )
}

/* Asks for the old password first. Somebody who came with Google sets their first one. */
function Password({ onDone }) {
  const { user, reload } = useApp()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const [seen, setSeen] = useState(false)
  const old = user.has_password
  if (!open) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
        <p className="min-w-0 text-[14px] leading-5"><span className="block font-medium">Password</span><span className="text-mute">{old ? (user.has_google ? 'You can also sign in with Google' : 'You sign in with your email') : 'You sign in with Google and have none'}</span></p>
        <button type="button" onClick={() => setOpen(true)} className={`${quiet} !h-9 !text-[13px]`}>{old ? 'Change it' : 'Set one'}</button>
      </div>
    )
  }
  const save = async (e) => {
    e.preventDefault()
    // Read from the form, because Chrome can fill in a password without telling React.
    const form = e.currentTarget.elements
    if (form.new.value.length < 8) return setProblem('Please use at least 8 characters.')
    setBusy(true)
    setProblem('')
    try {
      await api('/account/password', { method: 'POST', body: { current: form.current?.value ?? '', new: form.new.value } })
      notify({ variant: 'success', title: old ? 'Your password is changed' : 'Your password is set', message: 'Every other device is signed out.' })
      setOpen(false)
      onDone()
      reload()
    } catch (error) {
      setProblem(error.message)
    }
    setBusy(false)
  }
  const type = seen ? 'text' : 'password'
  return (
    <form onSubmit={save} className="space-y-3.5 text-[14px]">
      {/* Tells the password manager which account this is. */}
      <input type="email" name="email" autoComplete="username" value={user.email} readOnly hidden />
      {old && <label className="block font-medium">Your password now<input name="current" type={type} required autoFocus autoComplete="current-password" maxLength={128} className={`mt-1.5 h-11 font-normal ${field}`} /></label>}
      <label className="block font-medium">New password<input name="new" type={type} required autoFocus={!old} autoComplete="new-password" maxLength={128} placeholder="At least 8 characters" className={`mt-1.5 h-11 font-normal ${field}`} /></label>
      <label className="flex w-fit cursor-pointer items-center gap-2.5"><input type="checkbox" checked={seen} onChange={() => setSeen(!seen)} className="size-4 accent-ink" />Show what I type</label>
      {problem && <p role="alert" className="leading-5 text-ink">{problem}</p>}
      <div className="flex gap-2"><button type="submit" disabled={busy} className={`${primary} !h-9 !text-[13px]`}>{busy ? 'Saving' : 'Save'}</button><button type="button" onClick={() => { setOpen(false); setProblem('') }} className={`${quiet} !h-9 !text-[13px]`}>Cancel</button></div>
    </form>
  )
}

/* The password, and every browser that is signed in. */
export function Security() {
  const [devices, setDevices] = useState(null)
  const [problem, setProblem] = useState('')
  const load = useCallback(() => api('/account/sessions').then((list) => { setDevices(list); setProblem('') }, (error) => setProblem(error.message)), [])
  useEffect(() => { load() }, [load])
  const end = async (id) => {
    try {
      await api(`/account/sessions${id ? `?id=${id}` : ''}`, { method: 'DELETE' })
      notify({ variant: 'success', title: id ? 'That device is signed out' : 'All other devices are signed out' })
    } catch (error) {
      notify({ variant: 'error', title: 'That did not work', message: error.message })
    }
    load()
  }
  const others = (devices ?? []).filter((d) => !d.here)
  return (
    <Part id="security" name="Security">
      <div className="mt-5"><Password onDone={load} /></div>
      <div className="mt-5 border-t border-line pt-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="text-[14px] leading-5 font-normal">Where you are signed in</h3>
          {others.length > 1 && <button type="button" onClick={() => end()} className="text-[13px] font-medium underline underline-offset-4">Sign out all others</button>}
        </div>
        {problem && <p role="alert" className="mt-2 text-[14px] leading-5 text-ink">{problem}</p>}
        <ul className="mt-2.5 space-y-1">
          {(devices ?? []).map((d) => (
            <li key={d.id} className="flex items-center gap-3 py-1.5">
              <span className={`grid size-9 shrink-0 place-items-center rounded-[11px] ${d.here ? 'bg-ink text-white' : 'bg-page text-soft'}`}><Icon path={icons.laptop} /></span>
              <p className="min-w-0 flex-1 text-[14px] leading-5"><span className="block truncate font-medium">{d.device || 'Unknown browser'}</span><span className="block text-[13px] leading-[18px] text-mute">{d.here ? 'This one' : `Last seen ${when(d.seen_at)}`}</span></p>
              {!d.here && <button type="button" onClick={() => end(d.id)} className={`${quiet} !h-8 !px-3 !text-[13px]`}>Sign out</button>}
            </li>
          ))}
        </ul>
      </div>
    </Part>
  )
}

/* The user can take everything with them, or have it deleted. */
export function Data() {
  const { user, deleteAccount } = useApp()
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const go = async (e) => {
    e.preventDefault()
    const { value } = e.currentTarget.elements.proof
    setBusy(true)
    const error = await deleteAccount(user.has_password ? { password: value } : { email: value })
    if (!error) return
    setProblem(error)
    setBusy(false)
  }
  return (
    <Part id="data" name="Your data" ground="border border-edge">
      <div className="mt-1 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <p className={`${text} text-mute`}>Your emails in Gmail stay as they are.</p>
        <div className="flex flex-wrap gap-2">
          <a href="/api/account/export" download="arcmail-data.json" className={quiet}><Icon path={icons.save} />Download my data</a>
          {!asking && <button type="button" onClick={() => setAsking(true)} className={quiet}><Icon path={icons.bin} />Delete my account</button>}
        </div>
      </div>
      {asking && (
        <form onSubmit={go} className="mt-4 rounded-[16px] bg-page p-4 text-[14px]">
          <p className="max-w-[64ch] leading-[21px] text-pretty text-ink"><span className="block font-medium">This cannot be undone.</span>Your emails, tasks, replies, jobs, rules and settings in ARCMAIL are deleted at once, and I give back the access to your Gmail.</p>
          <div className="mt-4 flex flex-wrap items-end gap-2">
            <label className="min-w-0 flex-1 basis-60 font-medium">{user.has_password ? 'Your password' : `Type ${user.email}`}<input name="proof" type={user.has_password ? 'password' : 'email'} required autoFocus autoComplete={user.has_password ? 'current-password' : 'off'} maxLength={320} className={`mt-1.5 h-10 font-normal ${field}`} /></label>
            <button type="submit" disabled={busy} className={primary}>{busy ? 'Deleting' : 'Delete everything'}</button>
            <button type="button" disabled={busy} onClick={() => { setAsking(false); setProblem('') }} className={quiet}>Keep my account</button>
          </div>
          {problem && <p role="alert" className="mt-3 leading-5 text-ink">{problem}</p>}
        </form>
      )}
    </Part>
  )
}
