import { AFTER_MODAL_CLOSE_MS } from '@/constants/ui'
import { useT } from '@/hooks/use-t'
import type { FilterMenuSection } from '@/lib/types'
import { useRouter, type Href } from 'expo-router'
import { useMemo } from 'react'

/**
 * The "Search" section of a header dropdown: search the collections, or all duas (with filters). Pass it as
 * `extraSections` of `AppearanceMenuButton` so Appearance stays beneath it.
 * A screen opens after the dropdown has closed (two native modals cannot overlap on iOS).
 */
export function useSearchMenuSection(): FilterMenuSection {
  const t = useT()
  const router = useRouter()

  return useMemo(() => {
    const open = (path: '/search' | '/search-collections') => () => {
      setTimeout(() => router.push(path as Href), AFTER_MODAL_CLOSE_MS)
    }
    return {
      id: 'search',
      title: t('common.search'),
      options: [
        { id: 'search-collections', label: t('search.collectionsMenuOption'), icon: 'folder-search-outline', onSelect: open('/search-collections') },
        { id: 'search-duas', label: t('search.menuOption'), icon: 'magnify', onSelect: open('/search') },
      ],
    }
  }, [t, router])
}
