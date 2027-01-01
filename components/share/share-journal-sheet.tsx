import { ShareListActionsRow } from '@/components/share/share-list-actions-row'
import { SharePickerStep } from '@/components/share/share-picker-step'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import type { NamedJournalList } from '@/constants/journal'
import { useShareColors } from '@/hooks/use-share-colors'
import { useShareSheet } from '@/hooks/use-share-sheet'
import { journalShareText } from '@/lib/journal-utils'
import { useWindowDimensions } from 'react-native'

interface ShareJournalSheetProps {
  visible: boolean
  list: NamedJournalList
  onClose: () => void
}

/**
 * The Share sheet of a Dua journal list: the same sheet as a dua's (kindred, groups, a user code), but its bottom row
 * has only the social apps and More, which send the list as text. Save image and Card are left out: a list
 * has no picture. The person who receives it needs room for it (a journal holds 10 lists): that is checked when they accept.
 */
export function ShareJournalSheet({ visible, list, onClose }: ShareJournalSheetProps) {
  const c = useShareColors()
  const { height } = useWindowDimensions()
  const { picker, signIn, canSendToKindred } = useShareSheet({
    visible,
    onClose,
    target: { type: 'journal', id: list.id, journal: { name: list.name, duas: list.duas.map(({ text }) => ({ text })) } },
  })

  return (
    <BottomSheet visible={visible} onClose={onClose} backgroundColor={c.sheetBg} handleColor={c.handle} height={Math.round(height * 0.78)}>
      <SharePickerStep
        picker={picker}
        actions={<ShareListActionsRow text={journalShareText(list.name, list.duas)} title={list.name} />}
        canSendToKindred={canSendToKindred}
        onSignIn={signIn}
        onSent={onClose}
      />
    </BottomSheet>
  )
}
