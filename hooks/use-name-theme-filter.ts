import type { NameThemeId } from '@/constants/name-themes'
import type { ExploreArticle } from '@/data'
import { filterByThemes } from '@/lib/explore-utils'
import { useCallback, useMemo, useState } from 'react'

/**
 * The theme filter of the Names of Allah list: which themes are ticked, and the Names that have any of
 * them. With none ticked it passes every article through, so a topic without themes is not affected.
 */
export function useNameThemeFilter(articles: ExploreArticle[]) {
  const [selected, setSelected] = useState<NameThemeId[]>([])

  const toggle = useCallback(
    (theme: NameThemeId) => setSelected((current) => (current.includes(theme) ? current.filter((id) => id !== theme) : [...current, theme])),
    [],
  )
  const clear = useCallback(() => setSelected([]), [])
  const filtered = useMemo(() => filterByThemes(articles, selected), [articles, selected])

  return { selected, toggle, clear, filtered, isFiltering: selected.length > 0 }
}
