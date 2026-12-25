import { count } from './inbox.js'

/* "Nadia, Omar or uni.example" */
const either = (words) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} or ${words.at(-1)}`)
const big = (text) => text[0].toUpperCase() + text.slice(1)
const gone = 'a category that is gone'

/* Everything a rule can look at. `start` is the value it gets when the user adds it, and `tell` how it reads afterwards. */
export const conditions = [
  { id: 'senders', name: 'Who it comes from', icon: 'person', start: [], tell: (v) => `From ${either(v)}` },
  { id: 'words', name: 'Words in it', icon: 'text', start: [], tell: (v) => `Says ${either(v.map((w) => `"${w}"`))}` },
  { id: 'category_id', name: 'Its category', icon: 'folder', start: null, tell: (v, shelf) => `In ${shelf.byId[v]?.path ?? gone}` },
  { id: 'level', name: 'Its priority', icon: 'rank', start: 'High', tell: (v) => (v === 'Critical' ? 'Is critical' : `${v} priority or more`) },
  { id: 'needs_reply', name: 'It waits for an answer', icon: 'reply', start: true, tell: () => 'Waits for an answer' },
  { id: 'about', name: 'In your own words', icon: 'spark', start: '', tell: (v) => big(v) },
]

/* Everything a rule can do. `not` are the actions that would say the opposite. */
export const actions = [
  { id: 'category_id', name: 'Put it in a category', icon: 'folder', start: null, tell: (v, shelf) => `Goes to ${shelf.byId[v]?.path ?? gone}` },
  { id: 'priority', name: 'Move it up or down', icon: 'rank', start: 'up', tell: (v) => (v === 'up' ? 'Comes first' : 'Can wait') },
  { id: 'done', name: 'Mark it as done', icon: 'check', start: true, not: ['todo', 'reply'], tell: () => 'Done right away' },
  { id: 'todo', name: 'Give me a task', icon: 'list', start: '', not: ['done'], tell: (v) => `Task: ${v}` },
  { id: 'reply', name: 'Prepare a reply', icon: 'pen', start: '', not: ['done', 'no_reply'], tell: (v) => `Reply: ${v}` },
  { id: 'no_reply', name: 'Write no reply', icon: 'close', start: true, not: ['reply'], tell: () => 'No reply from me' },
  { id: 'notify', name: 'Tell me right away', icon: 'bell', start: true, tell: () => 'I tell you right away' },
]

export const blank = {
  name: '', words: null,
  conditions: { senders: [], words: [], category_id: null, level: null, needs_reply: false, about: null },
  actions: { category_id: null, priority: null, done: false, todo: null, reply: null, no_reply: false, notify: false },
}

export const isSet = (v) => (Array.isArray(v) ? v.length > 0 : typeof v === 'string' ? v.trim().length > 0 : Boolean(v))
/* The parts of a rule that say something, ready to show. */
export const partsOf = (kinds, values, shelf) => kinds.filter((k) => isSet(values[k.id])).map((k) => ({ ...k, value: values[k.id], text: k.tell(values[k.id], shelf) }))
/* Only what is filled in, the way the server wants it. */
export const filled = (empty, values) => Object.fromEntries(Object.keys(empty).map((key) => [key, isSet(values[key]) ? (typeof values[key] === 'string' ? values[key].trim() : values[key]) : empty[key]]))
export const isEmpty = (values) => !Object.values(values).some(isSet)

/* A rule that names a removed category cannot work any more. */
export const isBroken = (rule, shelf) => [rule.conditions, rule.actions].some((part) => part.category_id && !shelf.byId[part.category_id])

/* A name for a rule without one: "From Library Services, can wait" */
const small = (text) => (text.startsWith('I ') ? text : text[0].toLowerCase() + text.slice(1))
export const nameFor = (parts) => parts.map((p, i) => (i ? small(p.text) : p.text)).join(', ').slice(0, 60)

/* What a rule did with one email, as in "put it in Bank and moved it up". */
const deeds = {
  category_id: (v, shelf) => `put it in ${shelf.byId[v]?.path ?? gone}`,
  priority: (v) => `moved it ${v}`,
  done: () => 'marked it as done',
  todo: () => 'gave you this task',
  reply: () => 'asked me to write a reply',
  no_reply: () => 'told me not to write a reply',
  notify: () => 'told me to tell you right away',
}
export const tellDeeds = (mark, email, shelf) => Object.keys(deeds).filter((name) => mark.did[name] && (name !== 'done' || email.done)).map((name) => deeds[name](mark.did[name], shelf))

/* What the user has written or could write, to start from. The first one names somebody they really get emails from. */
export function examplesFor(emails) {
  const quiet = emails.filter((e) => e.read && !e.needs_action && !e.warning && e.group.main.weight === 'later')
  const often = {}
  for (const e of quiet) often[e.sender] = (often[e.sender] ?? 0) + 1
  const [sender] = Object.entries(often).sort((a, b) => b[1] - a[1])[0] ?? []
  return [
    sender ? `Emails from ${sender} are done right away.` : 'Newsletters are done right away.',
    'If a teacher writes to me, it always comes first.',
    'When I get an invitation for Friday, prepare a reply that says I am away.',
  ]
}

export const tellHits = (rule, when) => (rule.hits ? `${count(rule.hits, 'email')} so far, the last one ${when(rule.last_hit_at)}` : 'No email yet')
