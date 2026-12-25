import { useEffect, useRef } from 'react'
import { Icon, icons } from '../ui.jsx'

/* A panel from the side, made with the browser's own dialog: it keeps the focus inside and closes with Escape.
   A field with `data-first` is ready to type in. */
export default function Sheet({ title, onClose, footer, children }) {
  const box = useRef(null)
  useEffect(() => {
    box.current.showModal()
    box.current.querySelector('[data-first]')?.focus()
  }, [])
  return (
    <dialog
      ref={box} aria-label={title} onClose={onClose} onClick={(e) => { if (e.target === box.current) box.current.close() }}
      className="m-0 ml-auto h-svh max-h-none w-full max-w-[29rem] bg-transparent p-0 text-ink transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none backdrop:bg-ink/25 motion-reduce:transition-none sm:p-3 starting:open:translate-x-10 starting:open:opacity-0"
    >
      <div className="flex h-full flex-col overflow-hidden bg-paper shadow-sheet sm:rounded-[1.6rem]">
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 pr-3 pl-6">
          <h2 className="truncate text-[20px] font-normal tracking-[-0.03em]">{title}</h2>
          <button type="button" aria-label="Close" onClick={() => box.current.close()} className="grid size-10 shrink-0 place-items-center rounded-full text-mute transition-colors hover:bg-page hover:text-ink"><Icon path={icons.close} /></button>
        </header>
        {children}
        {footer && <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-line px-6 py-4">{footer}</footer>}
      </div>
    </dialog>
  )
}
