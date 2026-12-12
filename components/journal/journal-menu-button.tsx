import { AppearanceMenuButton } from '@/components/ui/appearance-menu-button'
import { useManageMenuSection } from '@/hooks/use-manage-menu-section'
import { useT } from '@/hooks/use-t'
import type { FilterMenuOption } from '@/lib/types'

/** The three dots at the top right of the Dua journal screens: "Manage" (the screen's `options`), then Appearance. */
export function JournalMenuButton({ options }: { options: FilterMenuOption[] }) {
  const t = useT()
  const manageSection = useManageMenuSection(options)

  return <AppearanceMenuButton dots label={t('journal.menu')} extraSections={options.length > 0 ? [manageSection] : []} />
}
