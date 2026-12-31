import { Suspense, lazy, useEffect, useLayoutEffect } from 'react'
import { Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { answers, cvAnswers } from '../lib/google.js'
import { useFavicon } from '../lib/favicon.js'
import { heatOf } from '../lib/inbox.js'
import { AppProvider, useApp } from '../lib/store.jsx'
import { notify } from './Toaster.jsx'
import Loader from './app/Loader.jsx'
import Menu from './app/Menu.jsx'
import Safety from './app/Safety.jsx'
import Side, { useSide } from './app/Side.jsx'
import { primary } from './app/parts.jsx'
import { useDesk } from './jobs/useDesk.js'

const ApplyDesk = lazy(() => import('./jobs/ApplyDesk.jsx'))

/* The application the address asks for, above whatever page is open. */
function Desk() {
  const { jobs } = useApp()
  const [id, go] = useDesk()
  const job = jobs.find((j) => j.id === id)
  const next = jobs.find((j) => j.id !== id && (j.application?.ready || j.application?.toSend))
  return job && <Suspense><ApplyDesk key={id} job={job} next={next} onNext={() => go(next.id)} onClose={() => go(null)} /></Suspense>
}

function Frame() {
  const { user, emails, problem, load, readCv } = useApp()
  useFavicon(emails.some((e) => heatOf(e) === 'now'))
  const side = useSide()
  const { pathname } = useLocation()
  // The dashboard has its own colors, see index.css. The mark goes away with the dashboard.
  useLayoutEffect(() => {
    document.documentElement.dataset.plain = ''
    return () => { delete document.documentElement.dataset.plain }
  }, [])
  const [params, setParams] = useSearchParams()
  // Google sends the user back with a word in the address. It is said once, then it leaves the address.
  const answer = user && (answers[params.get('gmail') ?? params.get('google')] ?? cvAnswers[params.get('cv')])
  useEffect(() => {
    if (!answer) return
    notify(answer)
    // Whoever has left an application open to give the permission finds it open again.
    const desk = params.has('gmail') && sessionStorage.getItem('arcmail-desk')
    sessionStorage.removeItem('arcmail-desk')
    setParams(desk ? { job: desk, apply: desk } : {}, { replace: true })
    if (answer === cvAnswers.picked) readCv()
  }, [answer, setParams])
  if (!user) {
    return (
      <main className="grid min-h-svh place-items-center px-5 text-center text-[14px] text-mute">
        {problem ? (
          <div role="alert"><p>{problem}</p><button type="button" onClick={load} className={`mt-4 ${primary}`}>Try again</button></div>
        ) : <Loader now>Opening your mail</Loader>}
      </main>
    )
  }
  return (
    <div style={{ '--side': side.room }} className="flex h-svh flex-col lg:grid lg:grid-cols-[204px_minmax(0,1fr)]">
      <Menu />
      <Safety at={pathname}><Suspense fallback={<main className="flex min-h-0 flex-1"><Loader /></main>}><Outlet /></Suspense></Safety>
      <Safety beside at={pathname}><Side side={side} /></Safety>
      <Safety beside at={params.get('apply')}><Desk /></Safety>
    </div>
  )
}

/* The frame around every signed-in page. The data lives in the store, so changes carry between pages. */
export default function AppShell() {
  return <AppProvider><Frame /></AppProvider>
}
