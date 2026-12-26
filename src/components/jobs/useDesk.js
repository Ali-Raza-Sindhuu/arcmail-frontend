import { useSearchParams } from 'react-router-dom'

/* The application that lies open on the desk stands in the address, so every page can open it: ?apply=3 */
export function useDesk() {
  const [params, setParams] = useSearchParams()
  const go = (id) => setParams((now) => {
    const next = new URLSearchParams(now)
    id ? next.set('apply', id) : next.delete('apply')
    return next
  }, { replace: !id })
  return [Number(params.get('apply')) || null, go]
}
