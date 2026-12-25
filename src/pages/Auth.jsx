import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AuthPanel from '../components/AuthPanel.jsx'
import { clearToasts, notify } from '../components/Toaster.jsx'
import { ease } from '../components/motion.jsx'
import { api } from '../lib/api.js'
import { LogoTile } from '../components/ui.jsx'

/* In the style of the home page: sizes are in rem and grow with the screen, but text never gets too small to read. */
const small = 'text-[max(0.95rem,13px)] leading-[1.5]'
const pill = 'h-12 w-full rounded-full text-[max(1.05rem,14px)] font-medium transition-[background-color,border-color,transform] active:scale-[0.99] lg:h-[max(3.3rem,44px)]'
const copy = {
  signin: { title: 'Welcome back', intro: 'Log in to see what needs you today.', submit: 'Log in', ask: 'New to ARCMAIL?', other: 'Sign up', to: '/signup' },
  signup: { title: 'Create account', intro: 'Free while in testing. You connect Gmail later.', submit: 'Sign up', ask: 'Already have an account?', other: 'Log in', to: '/signin' },
}

/* What to say when Google sends the visitor back without a login. */
const stopped = 'You are not signed in'
const answers = {
  denied: { variant: 'warning', title: stopped, message: 'You stopped the Google login. You can try again or use your email.' },
  expired: { variant: 'warning', title: stopped, message: 'The Google login took too long or was opened twice. Please try again.' },
  failed: { variant: 'error', title: stopped, message: 'Google did not finish the login. Please try again.' },
  taken: { variant: 'warning', title: 'This email already has an account', message: 'Please log in with your email and password.' },
  setup: { variant: 'error', title: stopped, message: 'The Google keys are missing in backend/.env.' },
}

function check(mode, { name, email, password }) {
  const errors = {}
  if (mode === 'signup' && !name.trim()) errors.name = 'Please enter your name'
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Please enter a valid email address'
  if (!password) errors.password = 'Please enter your password'
  else if (mode === 'signup' && password.length < 8) errors.password = 'Please use at least 8 characters'
  return errors
}

function Field({ label, name, error, action, ...props }) {
  return (
    <div>
      <label htmlFor={name} className={`block font-medium ${small}`}>{label}</label>
      <div className="relative mt-1.5">
        <input
          id={name}
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`h-12 w-full rounded-[1rem] border bg-paper px-4 text-base text-ink transition-colors outline-none placeholder:text-[#74777c] lg:h-[max(3.1rem,42px)] lg:text-[max(1.05rem,14px)] ${action ? 'pr-12' : ''} ${error ? 'border-red focus:border-red' : 'border-line hover:border-[#8a8a86] focus:border-ink'}`}
          {...props}
        />
        {action}
      </div>
      {error && (
        <p id={`${name}-error`} className={`mt-1.5 flex items-center gap-2 text-red ${small}`}>
          <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="#dc4a3f" /><path d="M8 4v5M8 11.2v.6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" /></svg>
          {error}
        </p>
      )}
    </div>
  )
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="size-[1.1rem]" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  )
}

export default function Auth({ mode }) {
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [shown, setShown] = useState(false)
  const [busy, setBusy] = useState(false)
  const [remember, setRemember] = useState(true)
  const [params, setParams] = useSearchParams()
  const text = copy[mode]
  const navigate = useNavigate()

  useEffect(() => {
    document.title = `${mode === 'signin' ? 'Log in' : 'Sign up'} | ARCMAIL`
    window.scrollTo(0, 0)
    setErrors({})
  }, [mode])

  const answer = answers[params.get('google')]
  useEffect(() => {
    if (!answer) return
    notify(answer)
    // Out of the address, so a reload does not say it again.
    setParams({}, { replace: true })
  }, [answer, setParams])

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e) => {
      setValues({ ...values, [name]: e.target.value })
      setErrors({ ...errors, [name]: undefined })
    },
  })

  const submit = async (e) => {
    e.preventDefault()
    clearToasts()
    // Read from the form, not state: Chrome can fill saved logins without telling React.
    const form = e.currentTarget.elements
    const data = { name: form.name?.value ?? '', email: form.email.value.trim(), password: form.password.value }
    const found = check(mode, data)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) return form[first].focus()
    const { name, ...login } = data
    // On a phone the keyboard would cover the toast.
    if (window.matchMedia('(pointer: coarse)').matches) document.activeElement?.blur()
    setBusy(true)
    try {
      const user = await api(`/auth/${mode}`, { method: 'POST', body: mode === 'signup' ? data : { ...login, remember } })
      notify({ variant: 'success', ...(mode === 'signup' ? { title: 'Your account is ready', message: 'You see sample emails until you connect Gmail.' } : { title: `Welcome back, ${user.name.split(' ')[0]}` }) })
      navigate('/dashboard')
    } catch (error) {
      notify({ variant: 'error', title: mode === 'signup' ? 'Your account was not created' : 'You are not signed in', message: error.message })
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <main className="relative flex flex-col px-5 pt-4 pb-5 lg:px-[2.6rem] lg:pt-[1.6rem] short:pt-4 short:pb-3">
        <div aria-hidden="true" className="squares absolute inset-0 [mask-image:linear-gradient(#000,transparent_75%)]" />
        <header className="relative flex items-center justify-between gap-4">
          <Link to="/" aria-label="ARCMAIL home" className="flex items-center gap-2 text-[1.1rem] font-semibold tracking-[-0.03em]"><LogoTile className="size-7 rounded-[0.5rem]" />ARCMAIL</Link>
          <p className={`flex items-center gap-3 text-mute ${small}`}>
            <span className="max-sm:hidden">{text.ask}</span>
            <Link to={text.to} replace className="flex h-10 items-center rounded-full bg-paper px-4 font-medium text-ink shadow-float transition-colors hover:bg-ink hover:text-white lg:h-[max(2.5rem,34px)]">{text.other}</Link>
          </p>
        </header>

        <div className="relative mx-auto my-auto w-full max-w-[max(27rem,340px)] py-8 lg:py-5 short:py-1.5">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={mode} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.35, ease }}>
              <h1 className="text-[2.8rem] leading-[1.05] font-medium tracking-[-0.05em] lg:text-[3.6rem] short:text-[3rem]">{text.title}</h1>
              <p className="mt-2 text-[1.0625rem] leading-[1.6] text-mute lg:text-[max(1.15rem,14px)]">{text.intro}</p>
            </motion.div>
          </AnimatePresence>

          {/* A normal link, because Google's login is a page of its own. */}
          <a href={`/api/gmail/signin?remember=${mode === 'signin' && remember}`} className={`mt-6 flex items-center justify-center gap-3 border border-line bg-paper hover:border-ink lg:mt-[1.4rem] short:mt-4 ${pill}`}>
            <GoogleMark />Continue with Google
          </a>

          <div className={`my-4 flex items-center gap-4 text-mute lg:my-[0.9rem] short:my-2 ${small}`}>
            <span className="h-px flex-1 bg-edge" />or<span className="h-px flex-1 bg-edge" />
          </div>

          <form noValidate onSubmit={submit}>
            <AnimatePresence initial={false}>
              {mode === 'signup' && (
                <motion.div key="name" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} className="overflow-hidden">
                  <div className="pb-3.5"><Field label="Name" type="text" autoComplete="name" {...field('name')} /></div>
                </motion.div>
              )}
            </AnimatePresence>
            <Field label="Email" type="email" autoComplete="email" placeholder="you@example.com" {...field('email')} />
            <div className="mt-3.5 lg:mt-[0.9rem]">
              <Field
                label="Password"
                type={shown ? 'text' : 'password'}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                placeholder={mode === 'signup' ? 'At least 8 characters' : undefined}
                action={
                  <button type="button" aria-pressed={shown} aria-label="Show password" onClick={() => setShown(!shown)} className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-[1rem] text-mute transition-colors hover:text-ink">
                    <svg viewBox="0 0 24 24" className="size-[1.2rem]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
                      {!shown && <path d="M4 4l16 16" />}
                    </svg>
                  </button>
                }
                {...field('password')}
              />
            </div>
            {mode === 'signin' && (
              <div className={`mt-3 flex items-center justify-between gap-3 ${small}`}>
                <label className="flex cursor-pointer items-center gap-2 text-mute">
                  <input type="checkbox" name="remember" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 cursor-pointer accent-ink" />Remember me
                </label>
                <button type="button" onClick={() => notify({ variant: 'warning', title: 'Password reset is not ready yet' })} className="font-medium underline-offset-4 hover:underline">Forgot password?</button>
              </div>
            )}
            <button type="submit" disabled={busy} className={`mt-5 bg-ink text-white shadow-float hover:bg-[#2b2b2b] disabled:opacity-60 lg:mt-[1.2rem] ${pill}`}>{busy ? 'Please wait' : text.submit}</button>
          </form>
        </div>

        <p className="relative text-center text-[max(0.85rem,12px)] leading-[1.5] text-mute">
          By continuing, you agree to our <Link to="/terms" target="_blank" className="font-medium text-ink hover:underline">Terms of Service</Link> and <Link to="/privacy" target="_blank" className="font-medium text-ink hover:underline">Privacy Policy</Link>.
        </p>
      </main>

      <AuthPanel />
    </div>
  )
}
