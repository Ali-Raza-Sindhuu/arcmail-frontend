const SIZE = 55.5 // px on the 1536px canvas
const hex = { orange: [249, 140, 66], pink: [250, 92, 158], purple: [150, 110, 245] }

/* Soft colored squares. Each blob is [color, x, y, width, height], in canvas px from the top left. */
export default function Tiles({ rows, blobs, className = '' }) {
  const columns = 28
  const cells = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      const x = (c + 0.5) * SIZE
      const y = (r + 0.5) * SIZE
      let strength = 0
      const mix = [0, 0, 0]
      for (const [color, bx, by, w, h] of blobs) {
        const pull = Math.exp(-(((x - bx) / w) ** 2) - ((y - by) / h) ** 2)
        strength += pull
        hex[color].forEach((v, i) => { mix[i] += v * pull })
      }
      const alpha = Math.min(0.78, strength * 0.8)
      if (alpha < 0.03) continue
      const rgb = mix.map((v) => Math.round(v / strength)).join(' ')
      cells.push(
        <span
          key={`${r}-${c}`}
          className="absolute animate-tile rounded-[0.55rem] motion-reduce:animate-none"
          style={{
            left: `${(c * SIZE) / 16}rem`, top: `${(r * SIZE) / 16}rem`, width: `${(SIZE - 4.5) / 16}rem`, height: `${(SIZE - 4.5) / 16}rem`,
            background: `linear-gradient(rgb(${rgb} / ${alpha * 0.72}) 48%, rgb(${rgb} / ${alpha}) 52%)`,
            boxShadow: `inset 0 0 0 1px rgb(${rgb} / ${alpha * 0.55})`,
            animationDelay: `${-((c * 0.32 + r * 0.5) % 5)}s`,
          }}
        />,
      )
    }
  }
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${className}`} style={{ width: `${(columns * SIZE) / 16}rem`, height: `${(rows * SIZE) / 16}rem` }}>
      {cells}
    </div>
  )
}
