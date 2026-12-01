import { useSearch } from '@/hooks/use-search'
import { duaSearchFields } from '@/lib/dua-utils'
import type { Dua } from '@/redux/reducers/duasSlice'
import { useEffect } from 'react'

/** Search for a dua picker sheet: filters `duas` by their text, and starts with an empty box each time the sheet opens. */
export function useDuaPickerSearch(duas: Dua[], visible: boolean) {
  const search = useSearch(duas, duaSearchFields)
  const { setQuery } = search

  useEffect(() => {
    if (!visible) setQuery('')
  }, [visible, setQuery])

  return search
}
