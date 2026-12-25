import { Calendar, CodeXml, Dumbbell, Gamepad2, Gift, Heart, HeartPulse, House, Music, Plane, ShoppingBag, Star, Tag, Users, Utensils, Wrench } from 'lucide-react'
import { categoryById } from '../../data/categories.js'
import { Icon } from '../ui.jsx'

/* The first eight are our own drawings, the same as on the home page. */
const more = {
  home: House, family: Users, health: HeartPulse, travel: Plane, shopping: ShoppingBag, food: Utensils, sport: Dumbbell, music: Music,
  games: Gamepad2, code: CodeXml, tools: Wrench, star: Star, heart: Heart, gift: Gift, calendar: Calendar, tag: Tag,
}
export const iconNames = [...Object.keys(categoryById), ...Object.keys(more)]

export default function CategoryIcon({ name, className = 'size-4' }) {
  if (categoryById[name]) return <Icon path={categoryById[name].icon} className={className} />
  const Drawn = more[name] ?? Tag
  return <Drawn aria-hidden="true" strokeWidth={1.7} className={`shrink-0 ${className}`} />
}
