import { useT } from '@/hooks/use-t'
import type { FilterMenuOption } from '@/lib/types'

/** The "Reorder" option of a header dropdown (Home, Favorites): one place for its label and icon. */
export function useReorderMenuOption(onSelect: () => void): FilterMenuOption {
  const t = useT()
  return { id: 'reorder', label: t('list.reorder'), icon: 'swap-vertical', onSelect }
}
