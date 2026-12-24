import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link, useNavigate } from 'react-router-dom'
import AuthPanel from '../components/AuthPanel.jsx'
import { clearToasts, notify } from '../components/Toaster.jsx'
import { ease } from '../components/motion.jsx'
import { api } from '../lib/api.js'
import { LogoTile } from '../components/ui.jsx'

/* Sizes here are in px, not rem: this page keeps the small scale of its reference
   instead of growing with the viewport like the landing page does. */
const copy = {
  signin: { title: 'Welcome to ARCMAIL', intro: 'Please sign in with Google or your email.', submit: 'Continue', ask: 'New to ARCMAIL?', other: 'Sign up', to: '/signup' },
  signup: { title: 'Create your account', intro: 'Please sign up with Google or your email.', submit: 'Create account', ask: 'Already have an account?', other: 'Sign in', to: '/signin' },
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
      <label htmlFor={name} className="block text-[13px] leading-[18px] font-medium">{label}</label>
      <div className="relative mt-1.5">
        <input
          id={name}
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`h-9 w-full rounded-md border bg-paper px-2.5 text-[13px] text-ink transition-colors outline-none placeholder:text-[#74777c] max-lg:h-11 max-lg:text-base ${action ? 'pr-10' : ''} ${error ? 'border-red focus:border-red' : 'border-edge hover:border-[#8a8a86] focus:border-ink'}`}
          {...props}
        />
        {action}
      </div>
      {error && (
        <p id={`${name}-error`} className="mt-2 flex items-center gap-2 text-[13px] leading-[18px] text-red">
          <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="#dc4a3f" /><path d="M8 4v5M8 11.2v.6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" /></svg>
          {error}
        </p>
      )}
    </div>
  )
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="size-3.5" aria-hidden="true">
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
  const text = copy[mode]
  const navigate = useNavigate()

  useEffect(() => {
    document.title = `${mode === 'signin' ? 'Sign in' : 'Sign up'} | ARCMAIL`
    window.scrollTo(0, 0)
    setErrors({})
  }, [mode])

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
      const user = await api(`/auth/${mode}`, { method: 'POST', body: mode === 'signup' ? data : { ...login, remember: form.remember.checked } })
      notify({ variant: 'success', ...(mode === 'signup' ? { title: 'Your account is ready', message: 'You see sample emails until you connect Gmail.' } : { title: `Welcome back, ${user.name.split(' ')[0]}` }) })
      navigate('/dashboard')
    } catch (error) {
      notify({ variant: 'error', title: mode === 'signup' ? 'Your account was not created' : 'You are not signed in', message: error.message })
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <main className="flex flex-col items-center px-5 pt-6 pb-4">
        <div className="my-auto w-full max-w-[360px]">
          <Link to="/" aria-label="ARCMAIL home" className="mx-auto block w-fit rounded-[9px]"><LogoTile className="size-9 rounded-[9px]" /></Link>
          <h1 className="mt-3.5 text-center text-[20px] leading-7 font-semibold tracking-[-0.01em]">{text.title}</h1>
          <p className="mt-1 text-center text-[13px] leading-5 text-mute">{text.intro}</p>

          <button type="button" onClick={() => notify({ variant: 'warning', title: 'Google sign-in is not ready yet', message: 'Please use your email and a password for now.' })} className="relative mt-5 h-11 w-full rounded-lg border border-edge bg-paper text-[14px] font-medium transition-colors hover:border-ink hover:bg-page">
            <span className="absolute top-1/2 left-2 grid size-7 -translate-y-1/2 place-items-center rounded-md bg-white"><GoogleMark /></span>
            Continue with Google
          </button>

          <div className="my-4 flex items-center gap-3 text-[11px] leading-4 text-mute">
            <span className="h-px flex-1 bg-line" />OR<span className="h-px flex-1 bg-line" />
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
            <div className="mt-3.5">
              <Field
                label="Password"
                type={shown ? 'text' : 'password'}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                placeholder={mode === 'signup' ? 'At least 8 characters' : undefined}
                action={
                  <button type="button" aria-pressed={shown} aria-label="Show password" onClick={() => setShown(!shown)} className="absolute inset-y-0 right-0 grid w-10 place-items-center text-mute transition-colors hover:text-ink">
                    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
                      {!shown && <path d="M4 4l16 16" />}
                    </svg>
                  </button>
                }
                {...field('password')}
              />
            </div>
            {mode === 'signin' && (
              <div className="mt-3 flex items-center justify-between text-[13px] leading-[18px]">
                <label className="flex cursor-pointer items-center gap-2 text-mute">
                  <input type="checkbox" name="remember" defaultChecked className="size-3.5 cursor-pointer accent-ink" />Remember me
                </label>
                <button type="button" onClick={() => notify({ variant: 'warning', title: 'Password reset is not ready yet' })} className="font-medium underline-offset-4 hover:underline">Forgot password?</button>
              </div>
            )}
            <button type="submit" disabled={busy} className="mt-4 disabled:opacity-60 h-9 w-full rounded-md bg-ink text-[13px] font-medium text-white transition-colors hover:bg-[#2b2b2b] max-lg:h-11">{busy ? 'Please wait' : text.submit}</button>
          </form>

          <p className="mt-5 text-center text-[13px] leading-[18px] text-mute">
            {text.ask} <Link to={text.to} replace className="font-medium text-ink underline-offset-4 hover:underline">{text.other}</Link>
          </p>
        </div>

        <p className="pt-4 text-center text-[11px] leading-4 text-mute">
          By continuing, you agree to our <a href="#" className="font-medium text-ink hover:underline">Terms of Service</a> and <a href="#" className="font-medium text-ink hover:underline">Privacy Policy</a>.
        </p>
      </main>

      <AuthPanel />
    </div>
  )
}
