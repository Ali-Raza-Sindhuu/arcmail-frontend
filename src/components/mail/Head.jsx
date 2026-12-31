import { useNavigate } from 'react-router-dom'
import { Looks } from '../app/parts.jsx'

const LOOK = 'arcmail-mail'
/* Where "Mail" in the menu leads: to the look the user has picked last. */
export const mailHome = () => (localStorage.getItem(LOOK) === 'board' ? '/priority' : '/inbox')

export function MailLooks({ value }) {
  const navigate = useNavigate()
  return <Looks value={value} onPick={(id) => { localStorage.setItem(LOOK, id); if (id !== value) navigate(id === 'board' ? '/priority' : '/inbox') }} />
}
