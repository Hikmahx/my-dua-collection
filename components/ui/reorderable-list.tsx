import { SortableItem, reorderAccessibility } from '@/components/ui/sortable-item'
import { DUA_ROW_GAP, DUA_ROW_HEIGHT } from '@/constants/dua-config'
import { reorderScrollViewProps, useDragReorder, useReorderScroll } from '@/hooks/use-drag-reorder'
import { listLayout } from '@/lib/reorder'
import tw from '@/lib/tailwind'
import { useMemo, type ReactNode } from 'react'
import { Text, View, type StyleProp, type ViewStyle } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated from 'react-native-reanimated'

export interface ReorderableListProps<T extends { id: string }> {
  items: T[]
  /** Called with the new order of ids when a drag ends in a different place. */
  onReorder: (ids: string[]) => void
  /**
   * The content of one row. It fills a row that is `rowHeight` tall: draw the background and corners
   * yourself, and put `handle` (the grip the user drags) where you want it.
   */
  renderRow: (item: T, index: number, handle: ReactNode) => ReactNode
  /** Names the row for screen readers: "Reorder <label>". */
  getLabel: (item: T) => string
  handleColor: string
  rowHeight?: number
  rowGap?: number
  emptyMessage: string
  emptyColor: string
  contentContainerStyle?: StyleProp<ViewStyle>
}

/**
 * A scrolling list whose rows the user drags into a new order by pressing and holding the grip.
 * The rows must all be the same height. It scrolls by itself while a row is dragged near the top or
 * bottom, and does not keep any order of its own: it reports each change through `onReorder` and
 * shows whatever order `items` has. Used by the Edit collection screen and by Favorites. The drag
 * itself is `useDragReorder`, shared with `ReorderableGrid`.
 */
export function ReorderableList<T extends { id: string }>({
  items,
  onReorder,
  renderRow,
  getLabel,
  handleColor,
  rowHeight = DUA_ROW_HEIGHT,
  rowGap = DUA_ROW_GAP,
  emptyMessage,
  emptyColor,
  contentContainerStyle,
}: ReorderableListProps<T>) {
  const pitch = rowHeight + rowGap
  const layout = useMemo(() => listLayout(pitch), [pitch])
  const ids = useMemo(() => items.map((item) => item.id), [items])
  const scroll = useReorderScroll()
  const { drag, dragging, moveBy } = useDragReorder({ ids, layout, scroll, onReorder })

  return (
    <Animated.ScrollView
      {...reorderScrollViewProps(scroll, dragging)}
      showsVerticalScrollIndicator
      contentContainerStyle={contentContainerStyle ?? tw`px-[16px] pb-[24px]`}
    >
      {items.length === 0 ? (
        <Text style={[tw`font-nunito text-[14px] text-center mt-[32px]`, { color: emptyColor }]}>{emptyMessage}</Text>
      ) : (
        <View style={{ height: items.length * pitch - rowGap }}>
          {items.map((item, index) => (
            <SortableItem key={item.id} id={item.id} index={index} layout={layout} width='100%' height={rowHeight} drag={drag}>
              {(gesture) =>
                renderRow(
                  item,
                  index,
                  <GestureDetector gesture={gesture}>
                    <View {...reorderAccessibility(item.id, getLabel(item), moveBy)} style={tw`w-[44px] h-[44px] items-center justify-center`}>
                      <DragDots color={handleColor} />
                    </View>
                  </GestureDetector>,
                )
              }
            </SortableItem>
          ))}
        </View>
      )}
    </Animated.ScrollView>
  )
}

/** The six dots of the grip: two columns of three. */
function DragDots({ color }: { color: string }) {
  return (
    <View style={{ width: 10, height: 17, justifyContent: 'space-between' }}>
      {[0, 1, 2].map((row) => (
        <View key={row} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: color }} />
          <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: color }} />
        </View>
      ))}
    </View>
  )
}
