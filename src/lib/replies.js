import { when } from './inbox.js'

export const tones = [['friendly', 'Friendly'], ['neutral', 'Neutral'], ['formal', 'Formal']]

/* What people ask for most, and the words the AI gets for it. */
export const wishes = [['Shorter', 'Make it shorter.'], ['More time', 'Ask for more time.'], ['Say no', 'Say no, politely.']]

/* Places the AI left for the user, such as [your available time]. `left` names them. "[DEV-2026]" or "[PDF]" from the user is no gap. */
export const gapsIn = (text, left) => [...text.matchAll(/\[[^[\]\n]{2,80}\]/g)].map((found) => ({ text: found[0], at: found.index })).filter((gap) => left.includes(gap.text) || /^\[\p{Ll}/u.test(gap.text))

/* Turns a reply from the API into what the pages show. `email` is null once the email is gone. */
export function describeReply(reply, email, gmail) {
  return {
    ...reply,
    email,
    when: when(reply.updated_at),
    fromGmail: !email || email.source === 'gmail',
    // Without the extra permission the user sends it by hand.
    canSend: Boolean(gmail?.active && gmail.can_send && email?.source === 'gmail' && reply.to_address),
    // Gmail never answered. After two minutes nobody waits for it any more.
    stuck: reply.status === 'sending' && Date.now() - new Date(reply.updated_at) > 120_000,
  }
}

const tellers = {
  cv: ({ wish, again }) => (again ? 'I took a CV that I made for a job like this' : wish ? `I changed the CV. You asked: "${wish}"` : 'I made a CV for this job'),
  written: ({ tone, wish }) => `I wrote it${tone ? ` in a ${tone} tone` : ''}${wish ? `. You asked: "${wish}"` : ''}`,
  rewritten: ({ tone, wish }) => (wish ? `I wrote it again. You asked: "${wish}"` : `I wrote it again in a ${tone} tone`),
  approved: ({ changed }) => (changed ? 'You changed it and approved it' : 'You approved it'),
  rejected: () => 'You threw it away',
  reopened: () => 'You put it back on your desk',
  failed: () => 'Gmail did not confirm that it was sent',
  sent: () => 'Gmail sent it',
  sent_by_you: () => 'You sent it in Gmail',
}
export const tellEvent = (event) => tellers[event.did]?.(event) ?? event.did

/* The tabs of the page, and which replies belong there. An email that needs an answer but has none yet is waiting, too. */
export const desks = [
  { id: 'waiting', name: 'Waiting', empty: 'Nobody waits for you' },
  { id: 'approved', name: 'Approved', empty: 'Nothing approved' },
  { id: 'sent', name: 'Sent', empty: 'Nothing sent yet' },
  { id: 'unsent', name: 'Not sent', empty: 'Nothing here' },
]
export function sortReplies(emails, replies) {
  const items = [
    ...replies.map((reply) => ({ key: reply.email ? `e${reply.email.id}` : `r${reply.id}`, reply, email: reply.email })),
    ...emails.filter((e) => e.needs_reply && !e.done && !e.reply && !e.warning).map((email) => ({ key: `e${email.id}`, reply: null, email })),
  ]
  const deskOf = ({ reply, email }) => {
    if (!reply) return 'waiting'
    if (reply.status === 'waiting' || reply.status === 'sending') return email?.done ? 'unsent' : 'waiting'
    return reply.status === 'rejected' ? 'unsent' : reply.status
  }
  const order = (a, b) => (b.email?.total ?? 0) - (a.email?.total ?? 0)
  const lists = Object.fromEntries(desks.map((d) => [d.id, items.filter((item) => deskOf(item) === d.id)]))
  lists.waiting.sort(order)
  return lists
}
