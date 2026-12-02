import { useT } from '@/hooks/use-t'
import type { FilterMenuOption, FilterMenuSection } from '@/lib/types'

/** The "Manage" section of a header dropdown (Home, the dua lists): the actions that change the list, such as Reorder. */
export function useManageMenuSection(options: FilterMenuOption[]): FilterMenuSection {
  const t = useT()
  return { id: 'manage', title: t('list.manage'), options }
}
