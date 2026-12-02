import { AFTER_MODAL_CLOSE_MS } from '@/constants/ui'
import { useT } from '@/hooks/use-t'
import type { FilterMenuSection } from '@/lib/types'
import { useRouter } from 'expo-router'
import { useMemo } from 'react'

/**
 * The "Search" section of a header dropdown: one option that opens the search screen (all duas,
 * with filters). Pass it as `extraSections` of `AppearanceMenuButton` so Appearance stays beneath it.
 * The screen opens after the dropdown has closed (two native modals cannot overlap on iOS).
 */
export function useSearchMenuSection(): FilterMenuSection {
  const t = useT()
  const router = useRouter()

  return useMemo(
    () => ({
      id: 'search',
      title: t('common.search'),
      options: [
        {
          id: 'search-duas',
          label: t('search.menuOption'),
          icon: 'magnify',
          onSelect: () => {
            setTimeout(() => router.push('/search'), AFTER_MODAL_CLOSE_MS)
          },
        },
      ],
    }),
    [t, router],
  )
}
