import { ago, nameOf } from './jobs.js'
import { useApp } from './store.jsx'

/* Finds what a key such as "e12" stands for: { to or href, name, about }. Emails that are gone have none. */
export function useSources(cards = []) {
  const { emails, jobs } = useApp()
  return (key) => {
    const id = Number(key.slice(1))
    if (key[0] === 'e') {
      const e = emails.find((x) => x.id === id)
      return e && { key, to: `/inbox?email=${id}`, name: e.sender, about: e.subject }
    }
    if (key[0] === 'j') {
      const j = jobs.find((x) => x.id === id)
      return j && { key, to: `/jobs?job=${id}`, name: j.company, about: nameOf(j) }
    }
    const c = cards.find((x) => x.key === key)
    return c && { key, href: c.url, name: c.sender, about: `${c.subject}, ${ago(c.at)}` }
  }
}
