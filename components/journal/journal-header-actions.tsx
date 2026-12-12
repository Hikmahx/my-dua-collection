import { JournalMenuButton } from '@/components/journal/journal-menu-button'
import { CancelButton } from '@/components/ui/cancel-button'
import { DoneButton } from '@/components/ui/done-button'
import { useJournalColors } from '@/hooks/use-journal-colors'
import type { JournalMode } from '@/hooks/use-journal-mode'
import type { FilterMenuOption } from '@/lib/types'

/** The top right of a Dua journal screen: the three dots in the normal view, "Cancel" while selecting, "Done" while reordering. */
export function JournalHeaderActions({ mode, options, onDone }: { mode: JournalMode; options: FilterMenuOption[]; onDone: () => void }) {
  const c = useJournalColors()
  if (mode === 'view') return <JournalMenuButton options={options} />
  return mode === 'select' ? <CancelButton onPress={onDone} color={c.accent} /> : <DoneButton onPress={onDone} color={c.accent} />
}
