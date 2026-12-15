import type { ReactElement, Ref } from 'react'
import { FlatList, useWindowDimensions } from 'react-native'

interface HorizontalPagerProps<T> {
  data: readonly T[]
  keyExtractor: (item: T) => string
  /** The page to open on. Only read when the pager first shows. */
  initialIndex?: number
  /** Draws one page, which is `width` wide (the screen). */
  renderPage: (item: T, index: number, width: number) => ReactElement
  /** The user finished a swipe and landed on this page. */
  onPageChange?: (index: number) => void
  /** To scroll to a page from code (`scrollToIndex`). */
  listRef?: Ref<FlatList<T>>
  /** How many screens' worth of pages stay mounted. Lower it when a page is heavy. */
  windowSize?: number
}

/**
 * Pages that swipe from side to side, one per swipe. It is a pager, so you can't swipe back from the
 * first page or forward from the last. The one pager of the app: the Dua screen and the Explore
 * articles / Names of Allah use it.
 */
export function HorizontalPager<T>({
  data,
  keyExtractor,
  initialIndex = 0,
  renderPage,
  onPageChange,
  listRef,
  windowSize,
}: HorizontalPagerProps<T>) {
  const { width } = useWindowDimensions()

  return (
    <FlatList
      ref={listRef}
      data={data}
      keyExtractor={keyExtractor}
      horizontal
      pagingEnabled // one page per swipe; also stops you swiping before the first or after the last
      bounces={false}
      overScrollMode='never'
      showsHorizontalScrollIndicator={false}
      initialScrollIndex={initialIndex}
      initialNumToRender={1}
      windowSize={windowSize}
      getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
      onMomentumScrollEnd={(event) => onPageChange?.(Math.round(event.nativeEvent.contentOffset.x / width))}
      renderItem={({ item, index }) => renderPage(item, index, width)}
    />
  )
}
