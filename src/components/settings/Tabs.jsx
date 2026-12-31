import { Segments } from '../app/parts.jsx'

/* The pages where people change how the agent works. They are not needed every day, so the menu has one entry for all of them. */
const pages = [{ id: 'settings', name: 'General', to: '/settings' }, { id: 'categories', name: 'Categories', to: '/categories' }, { id: 'rules', name: 'Rules', to: '/rules' }, { id: 'activity', name: 'Activity', to: '/activity' }]

export default function Tabs({ at }) {
  return <Segments label="Settings" options={pages} value={at} />
}
