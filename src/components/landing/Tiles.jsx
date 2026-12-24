const SIZE = 55.5 // px on the 1536px canvas
const LAYERS = 8
const hex = { orange: [249, 140, 66], pink: [250, 92, 158], purple: [150, 110, 245] }

/* Soft colored squares. Each blob is [color, x, y, width, height], in canvas px from the top left.
   Squares that shimmer together share a layer: one animation for every square kept the browser too busy to scroll smoothly. */
export default function Tiles({ rows, blobs, className = '' }) {
  const columns = 28
  const layers = Array.from({ length: LAYERS }, () => [])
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
      layers[Math.floor((((c * 0.32 + r * 0.5) % 5) / 5) * LAYERS)].push(
        <span
          key={`${r}-${c}`}
          className="absolute rounded-[0.55rem]"
          style={{
            left: `${(c * SIZE) / 16}rem`, top: `${(r * SIZE) / 16}rem`, width: `${(SIZE - 4.5) / 16}rem`, height: `${(SIZE - 4.5) / 16}rem`,
            background: `linear-gradient(rgb(${rgb} / ${alpha * 0.72}) 48%, rgb(${rgb} / ${alpha}) 52%)`,
            boxShadow: `inset 0 0 0 1px rgb(${rgb} / ${alpha * 0.55})`,
          }}
        />,
      )
    }
  }
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute left-1/2 -translate-x-1/2 ${className}`} style={{ width: `${(columns * SIZE) / 16}rem`, height: `${(rows * SIZE) / 16}rem` }}>
      {layers.map((cells, i) => <div key={i} className="absolute inset-0 animate-tile motion-reduce:animate-none" style={{ animationDelay: `${(-5 * i) / LAYERS}s` }}>{cells}</div>)}
    </div>
  )
}
