import { SortableItem, reorderAccessibility } from '@/components/ui/sortable-item'
import { useDragReorder, type ReorderScroll } from '@/hooks/use-drag-reorder'
import { slotY } from '@/lib/reorder'
import { useMemo, type ReactNode } from 'react'
import { View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'

export interface ReorderableGridProps<T extends { id: string }> {
  items: T[]
  /** How many items fit in a row. */
  columns: number
  /** Every item is this size, with `gap` between them (across and down). */
  itemWidth: number
  itemHeight: number
  gap: number
  /** The first `lockedCount` items stay where they are: they cannot be dragged, and nothing can be dropped before them. */
  lockedCount?: number
  /** The ScrollView the grid is in (see `useReorderScroll`). It scrolls by itself while an item is dragged near its edge. */
  scroll: ReorderScroll
  /** Called with the new order of ids when a drag ends in a different place. */
  onReorder: (ids: string[]) => void
  /** Called when an item is picked up and when it is let go: switch the ScrollView's own scrolling off meanwhile. */
  onDraggingChange?: (dragging: boolean) => void
  /** Names an item for screen readers: "Reorder <label>". */
  getLabel: (item: T) => string
  /** The item's content. It fills an `itemWidth` x `itemHeight` box. */
  renderItem: (item: T, index: number) => ReactNode
}

/**
 * A grid whose items the user drags into a new order by pressing and holding any of them. Lives inside a ScrollView
 * the parent owns. Like `ReorderableList` it keeps no order of its own: it reports each change through `onReorder` and
 * shows whatever order `items` has. The drag itself is `useDragReorder`, shared with the list.
 */
export function ReorderableGrid<T extends { id: string }>({
  items,
  columns,
  itemWidth,
  itemHeight,
  gap,
  lockedCount = 0,
  scroll,
  onReorder,
  onDraggingChange,
  getLabel,
  renderItem,
}: ReorderableGridProps<T>) {
  const layout = useMemo(
    () => ({ columns, pitchX: itemWidth + gap, pitchY: itemHeight + gap }),
    [columns, itemWidth, itemHeight, gap],
  )
  const ids = useMemo(() => items.map((item) => item.id), [items])
  const { drag, moveBy } = useDragReorder({ ids, layout, scroll, onReorder, lockedCount, onDraggingChange })
  const height = items.length === 0 ? 0 : slotY(items.length - 1, layout) + itemHeight

  return (
    <View style={{ height }}>
      {items.map((item, index) => {
        const draggable = index >= lockedCount
        return (
          <SortableItem
            key={item.id}
            id={item.id}
            index={index}
            layout={layout}
            width={itemWidth}
            height={itemHeight}
            drag={drag}
            draggable={draggable}
            viewProps={draggable ? reorderAccessibility(item.id, getLabel(item), moveBy) : undefined}
          >
            {(gesture) => <GestureDetector gesture={gesture}><View style={{ flex: 1 }}>{renderItem(item, index)}</View></GestureDetector>}
          </SortableItem>
        )
      })}
    </View>
  )
}
