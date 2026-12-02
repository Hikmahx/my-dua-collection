import type { DragState } from '@/hooks/use-drag-reorder'
import { slotX, slotY, type GridLayout } from '@/lib/reorder'
import type { ReactNode } from 'react'
import type { ViewProps } from 'react-native'
import { Gesture, type GestureType } from 'react-native-gesture-handler'
import Animated, { useAnimatedReaction, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'

/** How long an item is held before it lifts and can be dragged. */
const LONG_PRESS_MS = 140
const MOVE_MS = 160

/**
 * What a screen reader needs on whatever the user grabs to drag an item: its name, and the actions "Move up" and
 * "Move down" for people who cannot drag. `onMoveBy` is the `moveBy` of `useDragReorder`.
 */
export const reorderAccessibility = (
  id: string,
  label: string,
  onMoveBy: (id: string, step: number) => void,
): ViewProps => ({
  accessible: true,
  accessibilityRole: 'adjustable',
  accessibilityLabel: `Reorder ${label}`,
  accessibilityHint: 'Press and hold, then drag. Or use the actions to move it up or down.',
  accessibilityActions: [
    { name: 'moveUp', label: 'Move up' },
    { name: 'moveDown', label: 'Move down' },
  ],
  onAccessibilityAction: (event) => {
    if (event.nativeEvent.actionName === 'moveUp') onMoveBy(id, -1)
    if (event.nativeEvent.actionName === 'moveDown') onMoveBy(id, 1)
  },
})

interface SortableItemProps {
  id: string
  /** Where the item is in the list right now (only used for its first place). */
  index: number
  /** The layout (plain, for the first place; `drag.layout` follows later changes). */
  layout: GridLayout
  width: number | `${number}%`
  height: number
  drag: DragState
  /** false: the item stays where it is (a locked item). */
  draggable?: boolean
  /** Props for the item itself, for when the whole item is what is dragged (see `reorderAccessibility`). */
  viewProps?: ViewProps
  /** The item's content. Wrap whatever the user presses to drag in a `GestureDetector` with the `gesture` given. */
  children: (gesture: GestureType) => ReactNode
}

/**
 * Positions one item of a reorderable list or grid, slides it when others move, and lifts it while it is dragged.
 * It gives its content the gesture that starts the drag, so the content decides what is grabbed: a grip
 * (`ReorderableList`) or the whole item (`ReorderableGrid`).
 */
export function SortableItem({ id, index, layout, width, height, drag, draggable = true, viewProps, children }: SortableItemProps) {
  const { positions, activeId, dragX, dragY, layout: layoutValue } = drag
  const x = useSharedValue(slotX(index, layout))
  const y = useSharedValue(slotY(index, layout))

  // another item was dragged past this one: slide to the new place
  useAnimatedReaction(
    () => positions.value[id],
    (position) => {
      if (position === undefined || activeId.value === id) return
      x.value = withTiming(slotX(position, layoutValue.value), { duration: MOVE_MS })
      y.value = withTiming(slotY(position, layoutValue.value), { duration: MOVE_MS })
    },
  )
  // the layout changed (another number of columns): jump to the new place
  useAnimatedReaction(
    () => layoutValue.value,
    (current) => {
      const position = positions.value[id] ?? index
      x.value = slotX(position, current)
      y.value = slotY(position, current)
    },
  )
  // this item was let go: settle from where the finger left it into its place
  useAnimatedReaction(
    () => activeId.value === id,
    (isActive, wasActive) => {
      if (wasActive && !isActive) {
        const position = positions.value[id] ?? 0
        x.value = dragX.value
        y.value = dragY.value
        x.value = withTiming(slotX(position, layoutValue.value), { duration: MOVE_MS })
        y.value = withTiming(slotY(position, layoutValue.value), { duration: MOVE_MS })
      }
    },
  )

  const animatedStyle = useAnimatedStyle(() => {
    const active = activeId.value === id
    return {
      transform: [
        { translateX: active ? dragX.value : x.value },
        { translateY: active ? dragY.value : y.value },
        { scale: withTiming(active ? 1.02 : 1, { duration: 120 }) },
      ],
      zIndex: active ? 10 : 0,
      elevation: active ? 6 : 0,
      shadowOpacity: active ? 0.25 : 0,
    }
  })

  const gesture = Gesture.Pan()
    .enabled(draggable)
    .activateAfterLongPress(LONG_PRESS_MS)
    .onStart((event) => {
      drag.begin(id, event.absoluteX, event.absoluteY)
    })
    .onUpdate((event) => {
      drag.move(event.absoluteX, event.absoluteY)
    })
    .onFinalize(() => {
      if (activeId.value === id) drag.end()
    })

  return (
    <Animated.View
      {...viewProps}
      style={[
        { position: 'absolute', left: 0, top: 0, width, height },
        { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowRadius: 8 },
        animatedStyle,
      ]}
    >
      {children(gesture)}
    </Animated.View>
  )
}
