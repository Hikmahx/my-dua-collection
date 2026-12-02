/*
 * The maths behind a drag-to-reorder list or grid of items that all have the same size. These run on the
 * UI thread while an item is being dragged (hence the 'worklet' lines), so they only use plain values.
 * A list is a grid with one column.
 */

/** Where each item is: id -> index (0 is the first item: top left). */
export type Positions = Record<string, number>

export function positionsFromIds(ids: string[]): Positions {
  const positions: Positions = {}
  ids.forEach((id, index) => {
    positions[id] = index
  })
  return positions
}

/** The ids in order, from the first item. */
export function idsFromPositions(positions: Positions): string[] {
  'worklet'
  return Object.keys(positions).sort((a, b) => positions[a] - positions[b])
}

/**
 * How the items are laid out: `columns` per row, `pitchX` / `pitchY` apart (an item's size plus the gap). Item `i` sits
 * in column `i % columns` and row `floor(i / columns)`. A list is `columns: 1` (then `pitchX` is not used).
 */
export interface GridLayout {
  columns: number
  pitchX: number
  pitchY: number
}

export const listLayout = (pitch: number): GridLayout => ({ columns: 1, pitchX: 0, pitchY: pitch })

/** Where the top left corner of the item at `index` is, from the top left corner of the grid. */
export function slotX(index: number, layout: GridLayout): number {
  'worklet'
  return (index % layout.columns) * layout.pitchX
}

export function slotY(index: number, layout: GridLayout): number {
  'worklet'
  return Math.floor(index / layout.columns) * layout.pitchY
}

/**
 * The index an item sits at when its top left corner is at (`x`, `y`) from the top left corner of the grid. It is never
 * less than `minIndex` (the first items can be locked in place) and never past the last item.
 */
export function indexFromPoint(x: number, y: number, layout: GridLayout, count: number, minIndex = 0): number {
  'worklet'
  const column = layout.pitchX > 0 ? Math.min(Math.max(Math.round(x / layout.pitchX), 0), layout.columns - 1) : 0
  const row = Math.max(Math.round(y / layout.pitchY), 0)
  const last = Math.max(count - 1, 0)
  return Math.min(Math.max(row * layout.columns + column, Math.min(minIndex, last)), last)
}

/** Puts item `id` at `newIndex`; the items in between each move one place. */
export function moveTo(positions: Positions, id: string, newIndex: number): Positions {
  'worklet'
  const oldIndex = positions[id]
  if (oldIndex === undefined || oldIndex === newIndex) return positions
  const next: Positions = {}
  for (const key in positions) {
    const index = positions[key]
    if (key === id) next[key] = newIndex
    else if (oldIndex < newIndex && index > oldIndex && index <= newIndex) next[key] = index - 1
    else if (oldIndex > newIndex && index >= newIndex && index < oldIndex) next[key] = index + 1
    else next[key] = index
  }
  return next
}

/** A copy of `list` with the item at `from` moved to `to`. */
export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || from >= list.length || to < 0 || to >= list.length) return list
  const next = [...list]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

/**
 * How far to scroll (per frame) while an item is dragged near the top or bottom of the list:
 * negative scrolls up, positive scrolls down, and it speeds up the closer the finger is to the edge.
 */
export function autoScrollDelta(
  fingerY: number,
  viewTop: number,
  viewBottom: number,
  edge = 56,
  maxSpeed = 14,
): number {
  'worklet'
  if (fingerY < viewTop + edge) return -maxSpeed * Math.min(1, (viewTop + edge - fingerY) / edge)
  if (fingerY > viewBottom - edge) return maxSpeed * Math.min(1, (fingerY - (viewBottom - edge)) / edge)
  return 0
}
