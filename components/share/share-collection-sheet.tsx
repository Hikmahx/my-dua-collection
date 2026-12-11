import { SharePickerStep } from '@/components/share/share-picker-step'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { useShareColors } from '@/hooks/use-share-colors'
import { useShareSheet } from '@/hooks/use-share-sheet'
import { useWindowDimensions } from 'react-native'

interface ShareCollectionSheetProps {
  visible: boolean
  collectionId: string
  onClose: () => void
}

/**
 * The Share sheet of the Collection screen: only for sending the whole collection to kindred (each gets a pending
 * share). A collection has no picture, no copied text and no apps row: those are for a single dua (ShareDuaSheet).
 */
export function ShareCollectionSheet({ visible, collectionId, onClose }: ShareCollectionSheetProps) {
  const c = useShareColors()
  const { height } = useWindowDimensions()
  const { picker, signIn, canSendToKindred } = useShareSheet({ visible, onClose, target: { type: 'collection', id: collectionId } })

  return (
    <BottomSheet visible={visible} onClose={onClose} backgroundColor={c.sheetBg} handleColor={c.handle} height={Math.round(height * 0.78)}>
      <SharePickerStep picker={picker} canSendToKindred={canSendToKindred} onSignIn={signIn} onSent={onClose} />
    </BottomSheet>
  )
}
