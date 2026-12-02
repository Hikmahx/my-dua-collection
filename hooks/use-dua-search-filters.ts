import { useCollections } from '@/hooks/use-collections'
import { useT } from '@/hooks/use-t'
import {
  buildFacetOptions,
  EMPTY_SELECTION,
  FACET_KEYS,
  filterDuas,
  mapFacets,
  type FacetKey,
  type FacetOption,
  type FacetSelection,
} from '@/lib/dua-search'
import type { Dua } from '@/redux/reducers/duasSlice'
import { useCallback, useMemo, useState } from 'react'

export interface SearchFacet {
  key: FacetKey
  label: string
  options: FacetOption[]
  selectedIds: string[]
}

/**
 * The filters of the search screen (collection, tag, source, origin). Returns the duas that pass
 * them, and one `facet` per filter for its chip and its sheet. Search by text is separate
 * (`useSearch`), so the two can be combined.
 */
export function useDuaSearchFilters(duas: Dua[]) {
  const t = useT()
  const { userCollections, getName } = useCollections()
  const [selection, setSelection] = useState<FacetSelection>(EMPTY_SELECTION)

  const options = useMemo(() => {
    const labels = {
      collection: getName,
      origin: (origin: Dua['origin']) => t(`origin.${origin}`),
      surah: t('filter.surah'),
      hadith: t('filter.hadith'),
    }
    return mapFacets((key) => buildFacetOptions(duas, key, userCollections, labels))
  }, [duas, userCollections, getName, t])

  // forget ticked values that no dua has any more (e.g. the last dua with that tag was deleted)
  const active = useMemo(
    () => mapFacets((key) => selection[key].filter((id) => options[key].some((option) => option.id === id))),
    [selection, options],
  )

  const filtered = useMemo(() => filterDuas(duas, active, userCollections), [duas, active, userCollections])

  const facets: SearchFacet[] = useMemo(
    () =>
      FACET_KEYS.map((key) => ({
        key,
        label: t(`search.facet.${key}`),
        options: options[key],
        selectedIds: active[key],
      })).filter((facet) => facet.options.length > 0),
    [options, active, t],
  )

  const toggle = useCallback((key: FacetKey, id: string) => {
    setSelection((current) => ({
      ...current,
      [key]: current[key].includes(id) ? current[key].filter((other) => other !== id) : [...current[key], id],
    }))
  }, [])
  const clear = useCallback((key: FacetKey) => setSelection((current) => ({ ...current, [key]: [] })), [])
  const clearAll = useCallback(() => setSelection(EMPTY_SELECTION), [])

  const activeCount = FACET_KEYS.reduce((total, key) => total + active[key].length, 0)

  return { facets, filtered, activeCount, toggle, clear, clearAll }
}
