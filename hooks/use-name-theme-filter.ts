import type { NameThemeId } from '@/constants/name-themes'
import type { ExploreArticle } from '@/data'
import { filterByTheme } from '@/lib/explore-utils'
import { useCallback, useMemo, useState } from 'react'

/**
 * The theme filter of the Names of Allah list: which one theme is chosen (or none), and the Names that
 * belong to it. Choosing the chosen theme again clears it, like the "All" chip does. With none chosen it passes every article
 * through, so a topic without themes is not affected.
 */
export function useNameThemeFilter(articles: ExploreArticle[]) {
  const [selected, setSelected] = useState<NameThemeId | null>(null)

  const select = useCallback((theme: NameThemeId) => setSelected((current) => (current === theme ? null : theme)), [])
  const clear = useCallback(() => setSelected(null), [])
  const filtered = useMemo(() => filterByTheme(articles, selected), [articles, selected])

  return { selected, select, clear, filtered, isFiltering: selected !== null }
}
