import { useEffect } from 'react'

/* The tab icon of the dashboard: the same mark as the loader, with a red dot while something is urgent. */
const draw = (urgent) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0f0f0f"/><g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M7 25 16 7l9 18"/><path d="M11 18l5 4 5-4"/></g>${urgent ? '<circle cx="25" cy="7" r="7" fill="#fff"/><circle cx="25" cy="7" r="5.4" fill="#d5331f"/>' : ''}</svg>`)}`

/* The public pages keep the icon from index.html: it comes back when the dashboard is left. */
export function useFavicon(urgent) {
  useEffect(() => () => document.querySelector('link[rel="icon"]')?.setAttribute('href', '/favicon.svg'), [])
  useEffect(() => { document.querySelector('link[rel="icon"]')?.setAttribute('href', draw(urgent)) }, [urgent])
}
