import { marks, mistakeAbout, shortName } from '../../lib/activity.js'
import { sum } from '../../lib/inbox.js'
import { Fold, card, heading } from '../app/parts.jsx'
import { icons } from '../ui.jsx'

// A day without a time ends at 23:59.
const plain = (answer) => answer.replace(' 23:59', '').replace('none', 'no date')

/* The result of the test in backend/scripts/evaluate_ai.py. It is measured, so the mistakes are shown as well. */
export default function Exam({ exam, className = '' }) {
  const rows = Object.entries(marks).filter(([id]) => exam.marks[id])
  const right = sum(rows.map(([id]) => exam.marks[id].right))
  const all = sum(rows.map(([id]) => exam.marks[id].of))
  const wrong = [...new Set(exam.mistakes.map((m) => m.subject))]
  return (
    <section className={`flex flex-col bg-paper ${card} ${className}`}>
      <h2 className={heading}>Exam: {right} of {all} right</h2>
      <dl className="mt-4 space-y-2.5">
        {rows.map(([id, name]) => {
          const { right: good, of } = exam.marks[id]
          return (
            <div key={id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 text-[14px] leading-5">
              <dt>{name}</dt><dd className="font-medium tabular-nums">{good} of {of}</dd>
              <span aria-hidden="true" className="col-span-2 h-1.5 overflow-hidden rounded-full bg-well"><span className="block h-full rounded-full bg-ink" style={{ width: `${(good / of) * 100}%` }} /></span>
            </div>
          )
        })}
      </dl>
      {wrong.length > 0 && (
        <>
          <Fold name="Mistakes" icon={icons.alert} aside={wrong.length} className="mt-4 border-t border-line pt-1">
          <ul className="space-y-2 text-[14px] leading-5">
            {wrong.map((subject) => (
              <li key={subject} className="rounded-[14px] bg-page px-3.5 py-2.5">
                <span className="block font-medium">{subject}</span>
                {exam.mistakes.filter((m) => m.subject === subject).map((m) => <span key={m.about} className="block text-mute">{mistakeAbout[m.about]}: I said {plain(m.said)}, right is {plain(m.right)}</span>)}
              </li>
            ))}
          </ul>
          </Fold>
        </>
      )}
      <p className="mt-auto pt-5 text-[13px] leading-[18px] text-mute">{exam.emails} test emails, {new Date(exam.on).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}, {shortName(exam.model)}</p>
    </section>
  )
}
