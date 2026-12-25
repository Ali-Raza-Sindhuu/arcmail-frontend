import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import { api, runAgent } from './api.js'
import { count } from './inbox.js'

/* The conversation lives outside the page, so an answer goes on while the user looks at something else. */
const empty = { owner: null, talk: null, waiting: [], asked: null, steps: [], busy: false, problem: '' }
let now = empty
const listeners = new Set()
const put = (part) => { now = { ...now, ...part }; listeners.forEach((tell) => tell()) }
const listen = (tell) => { listeners.add(tell); return () => listeners.delete(tell) }

/* `onChange` is called when an answer has changed emails or written a reply. */
export function useChat(userId, onChange) {
  const chat = useSyncExternalStore(listen, () => now)
  const [lost, setLost] = useState('')
  const mine = chat.owner === userId

  const load = useCallback(async () => {
    if (now.busy && now.owner === userId) return
    setLost('')
    try {
      const { talk, waiting } = await api('/ask')
      if (!now.busy) put({ ...empty, owner: userId, talk, waiting })
    } catch (error) {
      if (!now.busy) setLost(error.message)
    }
  }, [userId])
  useEffect(() => { load() }, [load])

  const send = async (body, asked) => {
    if (now.busy) return
    const before = now.owner === userId ? now : empty
    put({ ...(now.owner === userId ? {} : empty), owner: userId, busy: true, asked, steps: [], problem: '', waiting: [] })
    let changed = false
    try {
      await runAgent('/ask', body, (step) => {
        if (now.owner !== userId) return
        if (step.step === 'tool') put({ steps: [...now.steps, step] })
        else {
          put({ talk: step.talk, waiting: step.waiting, asked: null, steps: [] })
          changed = Boolean(step.talk.at(-1)?.steps.some((s) => s.changed || s.reply))
        }
      })
      if (now.owner === userId) put({ busy: false })
    } catch (error) {
      // The question stays there, so it can be asked again.
      if (now.owner === userId) put({ talk: now.talk ?? [], busy: false, steps: [], problem: error.message, waiting: asked ? [] : before.waiting })
    }
    if (changed) onChange()
  }
  const clear = async () => {
    await api('/ask', { method: 'DELETE' })
    put({ ...empty, owner: userId, talk: [] })
  }
  return {
    ...(mine ? chat : empty), lost, load, clear,
    ask: (words) => send({ words }, words),
    decide: (yes) => send({ yes }, null),
  }
}

const quote = (words) => (words ? ` for “${words}”` : '')
/* What the agent does, or has done, with one of its tools. */
export function tellStep({ tool, args = {}, found, failed, refused }, shelfPath = (x) => x) {
  if (failed) return failed
  const hits = found === undefined ? '' : found ? `, ${found} found` : ', nothing found'
  if (tool === 'find_emails') return `Looked through your emails${quote([args.sender, args.words, args.category && shelfPath(args.category)].filter(Boolean).join(', '))}${hits}`
  if (tool === 'search_gmail') return `Searched all of your Gmail${quote(args.query)}${hits}`
  if (tool === 'read_email') return 'Read an email'
  if (tool === 'find_jobs') return `Looked at your jobs${quote(args.words)}${hits}`
  if (tool === 'write_reply') return 'Wrote a reply'
  if (refused) return 'Waited for your yes'
  return { mark_done: `Marked ${count(args.keys?.length ?? 1, 'email')} as done`, move_email: `Moved an email to ${args.category}`, set_date: 'Set a new date' }[tool] ?? 'Looked something up'
}
export const doing = (step) => ({
  find_emails: 'Looking through your emails', search_gmail: 'Searching your Gmail', read_email: 'Reading an email', find_jobs: 'Looking at your jobs',
  write_reply: 'Writing a reply', mark_done: 'Getting it ready', move_email: 'Getting it ready', set_date: 'Getting it ready',
}[step?.tool] ?? 'Thinking')

/* What the agent wants to change, as a question. */
export function wish({ tool, args }) {
  const keys = args.keys ?? [args.key]
  if (tool === 'mark_done') return { keys, text: keys.length === 1 ? 'Mark this email as done?' : `Mark these ${keys.length} emails as done?`, yes: 'Mark as done' }
  if (tool === 'move_email') return { keys, text: `Move it to ${args.category}?`, yes: 'Move it' }
  const day = new Date(`${args.day}T00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
  return { keys, text: `Set the date to ${day}${args.hour === undefined ? '' : `, ${String(args.hour).padStart(2, '0')}:${String(args.minute ?? 0).padStart(2, '0')}`}?`, yes: 'Set the date' }
}

/* An answer as lines: { item, text, keys }. The keys stand in square brackets, like [e12]. */
export function linesOf(answer) {
  return answer.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
    const item = /^[-•*]\s+/.test(line)
    return { item, keys: [...line.matchAll(/\[([egj]\d+)\]/g)].map((m) => m[1]), text: line.replace(/^[-•*]\s+/, '').replace(/\s*\[[egj]\d+\]/g, '') }
  })
}

/* Questions that make sense for this inbox today. */
export function questionsFor({ emails, tasks, jobs, gmail }) {
  const late = tasks.length > 0
  const person = emails.find((e) => e.read && e.needs_reply && !e.done && !e.warning)
  const list = [
    late && 'What should I do first today?',
    person && `What does ${person.sender} want from me?`,
    'What came in since yesterday?',
    emails.some((e) => e.warning) && 'Which emails look like tricks, and why?',
    jobs.length > 0 && 'Where do my applications stand?',
    gmail && 'Find the last invoice in my Gmail',
    tasks.length > 1 && 'Which deadlines come up this week?',
  ]
  return list.filter(Boolean).slice(0, 5)
}
