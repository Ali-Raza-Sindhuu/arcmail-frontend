import { useEffect, useRef, useState } from 'react'

/* A text field that saves itself, a moment after the last key or when the user leaves it.
   Gives what an input needs. `save` gets the clean text, and only if it is a new one. */
export function useDraft(saved, save, { needed = false } = {}) {
  const [text, setText] = useState(saved)
  const last = useRef(saved)
  const store = useRef()
  store.current = () => {
    const clean = text.trim()
    if (clean === last.current || (needed && !clean)) return
    last.current = clean
    save(clean)
  }
  useEffect(() => {
    const timer = setTimeout(() => store.current(), 900)
    return () => clearTimeout(timer)
  }, [text])
  useEffect(() => () => store.current(), [])
  return { value: text, onChange: (e) => setText(e.target.value), onBlur: () => store.current() }
}
