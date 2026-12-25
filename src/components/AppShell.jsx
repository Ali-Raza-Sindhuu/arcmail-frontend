import { Suspense, useEffect, useLayoutEffect } from 'react'
import { Outlet, useLocation, useSearchParams } from 'react-router-dom'
import { answers } from '../lib/google.js'
import { AppProvider, useApp } from '../lib/store.jsx'
import { notify } from './Toaster.jsx'
import Menu from './app/Menu.jsx'
import Safety from './app/Safety.jsx'
import Side, { useSide } from './app/Side.jsx'
import { primary } from './app/parts.jsx'
import { LogoTile } from './ui.jsx'

function Frame() {
  const { user, problem, load } = useApp()
  const side = useSide()
  const { pathname } = useLocation()
  // The dashboard has its own colors, see index.css. The mark goes away with the dashboard.
  useLayoutEffect(() => {
    document.documentElement.dataset.plain = ''
    return () => { delete document.documentElement.dataset.plain }
  }, [])
  const [params, setParams] = useSearchParams()
  // Google sends the user back with a word in the address. It is said once, then it leaves the address.
  const answer = user && answers[params.get('gmail') ?? params.get('google')]
  useEffect(() => {
    if (!answer) return
    notify(answer)
    setParams({}, { replace: true })
  }, [answer, setParams])
  if (!user) {
    return (
      <main className="grid min-h-svh place-items-center px-5 text-center text-[14px] text-mute">
        {problem ? (
          <div role="alert"><p>{problem}</p><button type="button" onClick={load} className={`mt-4 ${primary}`}>Try again</button></div>
        ) : <div role="status"><LogoTile className="mx-auto mb-4 size-12 animate-pulse rounded-[14px]" />Loading your emails</div>}
      </main>
    )
  }
  return (
    <div style={{ '--side': side.room }} className="flex h-svh flex-col lg:grid lg:grid-cols-[204px_minmax(0,1fr)]">
      <Menu />
      <Safety at={pathname}><Suspense fallback={<main className="flex-1" />}><Outlet /></Suspense></Safety>
      <Side side={side} />
    </div>
  )
}

/* The frame around every signed-in page. The data lives in the store, so changes carry between pages. */
export default function AppShell() {
  return <AppProvider><Frame /></AppProvider>
}
