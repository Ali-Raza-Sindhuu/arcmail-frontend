import { look } from '../data/categories.js'

/* The user's categories, ready to look up: `mains` in their order, and every category by its number.
   A subcategory takes its icon and color from the main one above it. */
export function makeShelf(list) {
  const byId = {}
  const mains = list.map((c) => {
    const main = { ...c, path: c.name, look }
    main.main = main
    main.parts = c.parts.map((p) => (byId[p.id] = { ...p, main, path: `${c.name} / ${p.name}`, icon: main.icon, look: main.look }))
    return (byId[c.id] = main)
  })
  return { mains, byId }
}

/* All emails of a category, for a main one with those of its subcategories. */
export const inGroup = (group) => (email) => Boolean(email.group) && (email.group.id === group.id || email.group.main.id === group.id)

export const weights = [
  { id: 'first', name: 'Comes first', note: 'These emails move up 20 points.' },
  { id: 'normal', name: 'Normal', note: 'Only what the email says counts.' },
  { id: 'later', name: 'Can wait', note: 'These emails move down 30 points and never become a task.' },
]
export const weightById = Object.fromEntries(weights.map((w) => [w.id, w]))
