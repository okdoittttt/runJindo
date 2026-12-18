// The canvas every character draws on: half-block pixel art, 2 pixel rows per
// terminal row, 24 cells wide and 6 rows tall (12 px).

export const W = 24
export const H = 12

export type Px = string | null

// A character: how it runs at a phase of its stride (0 up to 1) and how it rests
// between turns, each drawn onto an empty grid.
export type Character = {
  run: (g: Px[], phase: number) => void
  sit: (g: Px[]) => void
}

export const grid = (): Px[] => new Array<Px>(W * H).fill(null)
export const put = (g: Px[], x: number, y: number, c: Px) => {
  x = Math.round(x)
  y = Math.round(y)
  if (x >= 0 && y >= 0 && x < W && y < H) g[y * W + x] = c
}
export const rect = (g: Px[], x: number, y: number, w: number, h: number, c: Px) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(g, x + i, y + j, c)
}
export const line = (g: Px[], x0: number, y0: number, x1: number, y1: number, c: Px) => {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2))
  for (let i = 0; i <= steps; i++) put(g, x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, c)
}

export type Run = { text: string; color?: string; backgroundColor?: string }

// Packs the grid into rows of equal-looking runs of ▀ ▄ half blocks.
export const toRows = (g: Px[]): Run[][] => {
  const rows: Run[][] = []
  for (let cy = 0; cy < H / 2; cy++) {
    const row: Run[] = []
    for (let x = 0; x < W; x++) {
      const top = g[cy * 2 * W + x]
      const bot = g[(cy * 2 + 1) * W + x]
      let cell: Run
      if (top && bot) cell = top === bot ? { text: '█', color: top } : { text: '▀', color: top, backgroundColor: bot }
      else if (top) cell = { text: '▀', color: top }
      else if (bot) cell = { text: '▄', color: bot }
      else cell = { text: ' ' }
      const last = row[row.length - 1]
      if (last && last.color === cell.color && last.backgroundColor === cell.backgroundColor) last.text += cell.text
      else row.push(cell)
    }
    rows.push(row)
  }
  return rows
}
