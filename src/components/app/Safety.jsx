import { Component } from 'react'
import { notify } from '../Toaster.jsx'
import { primary, quiet } from './parts.jsx'

/* If a page breaks, only that page is gone, and the user can go on. `at` is the address: another page starts fresh.
   `beside` is for what stands beside the page or above it: it goes away, and the page stays. */
export default class Safety extends Component {
  state = { broken: false, at: this.props.at }

  static getDerivedStateFromError() {
    return { broken: true }
  }

  static getDerivedStateFromProps({ at }, state) {
    return at === state.at ? null : { broken: false, at }
  }

  componentDidCatch() {
    if (this.props.beside) notify({ id: 'beside', variant: 'error', title: 'This did not open', message: 'Please load the page again.', action: { label: 'Load again', onClick: () => location.reload() } })
  }

  render() {
    if (!this.state.broken) return this.props.children
    if (this.props.beside) return null
    return (
      <main role="alert" className="grid min-h-0 flex-1 place-items-center px-6 text-center">
        <div className="max-w-[40ch]">
          <h1 className="text-[20px] leading-7 font-normal tracking-[-0.03em]">This page has a problem</h1>
          <p className="mt-2 text-[14px] leading-[21px] text-pretty text-mute">Your emails and changes are safe. Load it again, or go to another page.</p>
          <div className="mt-5 flex justify-center gap-2">
            <button type="button" onClick={() => location.reload()} className={primary}>Load again</button>
            <a href="/dashboard" className={quiet}>Go to Home</a>
          </div>
        </div>
      </main>
    )
  }
}
