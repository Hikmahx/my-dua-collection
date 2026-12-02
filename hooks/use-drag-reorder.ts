import {
  autoScrollDelta,
  idsFromPositions,
  indexFromPoint,
  moveItem,
  moveTo,
  positionsFromIds,
  slotX,
  slotY,
  type GridLayout,
  type Positions,
} from '@/lib/reorder'
import { useCallback, useEffect, useState } from 'react'
import Animated, {
  measure,
  runOnJS,
  scrollTo,
  useAnimatedRef,
  useFrameCallback,
  useScrollViewOffset,
  useSharedValue,
  type AnimatedRef,
  type SharedValue,
} from 'react-native-reanimated'

/** The ScrollView a list or grid scrolls in: the drag reads how far it has scrolled, and scrolls it near its edges. */
export interface ReorderScroll {
  ref: AnimatedRef<Animated.ScrollView>
  y: SharedValue<number>
  contentHeight: SharedValue<number>
  /** Give this to the ScrollView (with `ref`) so the drag knows how far it can scroll. */
  onContentSizeChange: (width: number, height: number) => void
}

/** Make this where the ScrollView is, and give `ref` and `onContentSizeChange` to it. */
export function useReorderScroll(): ReorderScroll {
  const ref = useAnimatedRef<Animated.ScrollView>()
  const y = useScrollViewOffset(ref)
  const contentHeight = useSharedValue(0)
  const onContentSizeChange = useCallback(
    (_width: number, height: number) => {
      contentHeight.value = height
    },
    [contentHeight],
  )
  return { ref, y, contentHeight, onContentSizeChange }
}

/** The UI-thread state of a drag, shared by the items (see `SortableItem`). */
export interface DragState {
  layout: SharedValue<GridLayout>
  positions: SharedValue<Positions>
  activeId: SharedValue<string | null>
  dragX: SharedValue<number>
  dragY: SharedValue<number>
  begin: (id: string, fingerX: number, fingerY: number) => void
  move: (fingerX: number, fingerY: number) => void
  end: () => void
}

interface UseDragReorderOptions {
  ids: string[]
  layout: GridLayout
  scroll: ReorderScroll
  /** Called with the new order of ids when a drag ends in a different place. */
  onReorder: (ids: string[]) => void
  /** The first `lockedCount` items stay where they are: they cannot be dragged and nothing is dragged before them. */
  lockedCount?: number
  /** Called when an item is picked up and when it is let go (the ScrollView stops scrolling meanwhile). */
  onDraggingChange?: (dragging: boolean) => void
}

/**
 * The drag-to-reorder logic for items that all have the same size, laid out as a list or a grid (`layout`). It keeps
 * no order of its own: it reports each change through `onReorder` and shows whatever order `ids` has. It scrolls by
 * itself while an item is held near the top or bottom of the ScrollView. Used by `ReorderableList` and `ReorderableGrid`.
 */
export function useDragReorder({ ids, layout, scroll, onReorder, lockedCount = 0, onDraggingChange }: UseDragReorderOptions) {
  const idsKey = ids.join('|')
  const [dragging, setDragging] = useState(false)

  // UI-thread state of the drag
  const layoutValue = useSharedValue(layout)
  const locked = useSharedValue(lockedCount)
  const positions = useSharedValue<Positions>(positionsFromIds(ids))
  const count = useSharedValue(ids.length)
  const activeId = useSharedValue<string | null>(null)
  const dragX = useSharedValue(0)
  const dragY = useSharedValue(0)
  const fingerX = useSharedValue(0)
  const fingerY = useSharedValue(0)
  const startFingerX = useSharedValue(0)
  const startFingerY = useSharedValue(0)
  const startItemX = useSharedValue(0)
  const startItemY = useSharedValue(0)
  const startScrollY = useSharedValue(0)
  const { ref: scrollRef, y: scrollY, contentHeight } = scroll

  // the layout or the locked items changed (another number of columns, say)
  const { columns, pitchX, pitchY } = layout
  useEffect(() => {
    layoutValue.value = { columns, pitchX, pitchY }
    locked.value = lockedCount
  }, [columns, pitchX, pitchY, lockedCount, layoutValue, locked])

  // the list changed (an item was removed, or the order was saved): the items take their places
  useEffect(() => {
    const current = idsKey ? idsKey.split('|') : []
    positions.value = positionsFromIds(current)
    count.value = current.length
  }, [idsKey, positions, count])

  useEffect(() => {
    onDraggingChange?.(dragging)
  }, [dragging, onDraggingChange])

  const commit = useCallback(
    (newIds: string[]) => {
      setDragging(false)
      if (newIds.join('|') !== idsKey) onReorder(newIds)
    },
    [idsKey, onReorder],
  )

  /** Puts the dragged item under the finger (allowing for how far the list has scrolled) and shifts the others. */
  const updateDrag = () => {
    'worklet'
    const id = activeId.value
    if (id === null) return
    const l = layoutValue.value
    const x = startItemX.value + (fingerX.value - startFingerX.value)
    const y = startItemY.value + (fingerY.value - startFingerY.value) + (scrollY.value - startScrollY.value)
    const clampedX = Math.min(Math.max(x, 0), (l.columns - 1) * l.pitchX)
    const clampedY = Math.min(Math.max(y, 0), slotY(Math.max(count.value - 1, 0), l))
    dragX.value = clampedX
    dragY.value = clampedY
    const target = indexFromPoint(clampedX, clampedY, l, count.value, locked.value)
    if (positions.value[id] !== target) positions.value = moveTo(positions.value, id, target)
  }

  const drag: DragState = {
    layout: layoutValue,
    positions,
    activeId,
    dragX,
    dragY,
    begin: (id, x, y) => {
      'worklet'
      const l = layoutValue.value
      const index = positions.value[id] ?? 0
      activeId.value = id
      fingerX.value = x
      fingerY.value = y
      startFingerX.value = x
      startFingerY.value = y
      startItemX.value = slotX(index, l)
      startItemY.value = slotY(index, l)
      startScrollY.value = scrollY.value
      dragX.value = startItemX.value
      dragY.value = startItemY.value
      runOnJS(setDragging)(true)
    },
    move: (x, y) => {
      'worklet'
      fingerX.value = x
      fingerY.value = y
      updateDrag()
    },
    end: () => {
      'worklet'
      if (activeId.value === null) return
      activeId.value = null
      runOnJS(commit)(idsFromPositions(positions.value))
    },
  }

  // While an item is held near the top or bottom, keep scrolling even if the finger is still
  useFrameCallback(() => {
    if (activeId.value === null) return
    const view = measure(scrollRef)
    if (!view) return
    const delta = autoScrollDelta(fingerY.value, view.pageY, view.pageY + view.height)
    if (delta !== 0) {
      const maxScroll = Math.max(0, contentHeight.value - view.height)
      const next = Math.min(Math.max(scrollY.value + delta, 0), maxScroll)
      if (next !== scrollY.value) scrollTo(scrollRef, 0, next, false)
    }
    updateDrag()
  })

  /** Moves an item `step` places (screen readers: "Move up" / "Move down"), never into the locked items. */
  const moveBy = useCallback(
    (id: string, step: number) => {
      const from = ids.indexOf(id)
      const to = Math.min(Math.max(from + step, Math.min(lockedCount, ids.length - 1)), ids.length - 1)
      const reordered = moveItem(ids, from, to)
      if (reordered !== ids) onReorder(reordered)
    },
    [ids, lockedCount, onReorder],
  )

  return { drag, dragging, moveBy }
}

/** What a ScrollView needs to give the drag: its ref, content size, and no scrolling by hand while an item is held. */
export const reorderScrollViewProps = (scroll: ReorderScroll, dragging: boolean) => ({
  ref: scroll.ref,
  scrollEnabled: !dragging,
  onContentSizeChange: scroll.onContentSizeChange,
})
