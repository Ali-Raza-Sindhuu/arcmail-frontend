import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

/* Eases wheel scrolling and in-page links. Skipped when the visitor prefers reduced motion. */
export default function SmoothScroll() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ autoRaf: true, lerp: 0.09, allowNestedScroll: true })
    // Lenis' own `anchors` option lets the browser jump first, which flashes the target.
    const follow = (e) => {
      if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
      const hash = e.target.closest?.('a[href^="#"]')?.getAttribute('href')
      const target = hash?.length > 1 && document.getElementById(hash.slice(1))
      if (!target) return
      e.preventDefault()
      history.pushState(null, '', hash)
      // The page may have just become longer, which Lenis notices only a moment later.
      lenis.resize()
      lenis.scrollTo(hash === '#top' ? 0 : target)
    }
    document.addEventListener('click', follow)
    return () => {
      document.removeEventListener('click', follow)
      lenis.destroy()
    }
  }, [])
  return null
}
