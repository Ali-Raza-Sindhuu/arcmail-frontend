/* Applications by email: the agent makes the CV and the email, the user says yes, and then it goes out. */

export const applyWishes = [['Shorter', 'Make it shorter.'], ['Simpler words', 'Use simpler words.'], ['Projects', 'Say more about my projects.']]
export const isAddress = (text) => /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(text.trim())

/* Can the agent start? With Gmail connected, it needs the user's own CV from Google Drive. Without Gmail it plays with a sample CV. */
export const cvReady = (user) => !user.gmail || Boolean(user.drive?.active)

/* Turns the application of a job into what the pages show. `open` says if the user can still apply for the job. */
export function describeApplication({ application }, open) {
  if (!application) return null
  const { status, history, updated_at } = application
  return {
    ...application,
    // It waits for the user's yes.
    ready: open && status === 'waiting',
    // The user has said yes and sends it by hand.
    toSend: open && status === 'approved',
    // An invented company gets no email, so for a sample a yes is the end.
    done: status === 'sent' || (status === 'approved' && !open),
    // Gmail never answered. After two minutes nobody waits for it any more.
    stuck: status === 'sending' && Date.now() - new Date(updated_at) > 120_000,
    // A new version starts a new sheet of paper.
    version: history.filter((h) => ['cv', 'written', 'rewritten', 'reopened', 'failed'].includes(h.did)).length,
  }
}

/* Opens Gmail with the address and the subject. The text is copied, and a file cannot come with a link, so the user adds both. */
export const composeLink = ({ to_address, subject }) => `https://mail.google.com/mail/?${new URLSearchParams({ view: 'cm', fs: '1', to: to_address ?? '', su: subject })}`

const plain = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/* A pattern that finds in the CV what the job asks for: "FastAPI or Django" gives both. Null if there is nothing to look for. */
export function askedFor(needs) {
  const words = needs.flatMap((n) => n.need.split(/\s+(?:or|and|with)\s+|\s*[,/]\s*/)).map((w) => w.trim()).filter((w) => w && w.split(' ').length <= 3)
  if (!words.length) return null
  const all = [...new Set(words)].sort((a, b) => b.length - a.length).map(plain).join('|')
  return new RegExp(`(?<![\\p{L}\\p{N}])(${all})(?![\\p{L}\\p{N}+#])`, 'iu')
}
