import { useResponsive } from '@/hooks/use-responsive'

export const COLLECTION_GRID_GAP = 10

/**
 * The sizes of the collection card grid: 2 columns on phones, 3 on large phones/small tablets, 4 on big tablets. The
 * content is capped (and centred by the screen) so it doesn't stretch edge-to-edge on tablets.
 */
export function useCollectionGrid() {
  const { width, sideMargin } = useResponsive()
  const columns = width >= 900 ? 4 : width >= 600 ? 3 : 2
  const contentWidth = Math.min(width, 840) - sideMargin * 2
  const cardWidth = Math.floor((contentWidth - COLLECTION_GRID_GAP * (columns - 1)) / columns)
  return { columns, contentWidth, cardWidth }
}
