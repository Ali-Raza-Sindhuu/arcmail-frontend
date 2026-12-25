import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { Page } from '../components/app/parts.jsx'
import { Data, Security, You } from '../components/settings/Account.jsx'
import { Read, Send } from '../components/settings/Mailbox.jsx'
import Sort from '../components/settings/Sort.jsx'
import Tabs from '../components/settings/Tabs.jsx'
import Tell from '../components/settings/Tell.jsx'
import Way, { useWay } from '../components/settings/Way.jsx'
import Write from '../components/settings/Write.jsx'

/* How the agent works for this person, in the order in which it works. An address like /settings#write opens one part. */
export default function Settings() {
  const { hash } = useLocation()
  const parts = useRef(null)
  const [at, go] = useWay(parts)
  useEffect(() => { document.title = 'Settings | ARCMAIL' }, [])
  useEffect(() => { if (hash) go(hash.slice(1), 'instant') }, [hash])
  return (
    <Page name="Settings" tabs={<Tabs at="settings" />}>
      <div className="@4xl:grid @4xl:grid-cols-[9.5rem_minmax(0,1fr)] @4xl:gap-8">
        <Way at={at} onGo={go} className="sticky top-8 hidden self-start @4xl:block" />
        <div ref={parts} className="min-w-0 space-y-4">
          <Read />
          <Sort />
          <Write />
          <div className="grid gap-4 lg:grid-cols-2"><Send /><Tell /></div>
          <div className="grid gap-4 lg:grid-cols-2"><You /><Security /></div>
          <Data />
        </div>
      </div>
    </Page>
  )
}
