import { PillButton } from '@/components/ui/pill-button'
import { useCollectionEditColors } from '@/hooks/use-collection-edit-colors'
import tw from '@/lib/tailwind'
import { Modal, Pressable, Text, useWindowDimensions, View } from 'react-native'

interface DestructiveDialogProps {
  visible: boolean
  title: string
  body: string
  /** The red button, e.g. "Delete collection". */
  confirmLabel: string
  /** The quiet button that backs out, e.g. "Keep collection". */
  keepLabel: string
  onConfirm: () => void
  /** The keep button, tapping outside, or the back button. */
  onKeep: () => void
}

/**
 * An "are you sure?" card for something that cannot be undone: a title, an explanation, a red confirm button and a
 * quiet keep button. Tapping outside or the back button keeps things as they are. Delete collection and Remove duas
 * are both this dialog.
 */
export function DestructiveDialog({ visible, title, body, confirmLabel, keepLabel, onConfirm, onKeep }: DestructiveDialogProps) {
  const c = useCollectionEditColors().dialog
  const { width } = useWindowDimensions()

  return (
    <Modal visible={visible} transparent animationType='fade' statusBarTranslucent onRequestClose={onKeep}>
      <Pressable style={[tw`flex-1 items-center justify-center`, { backgroundColor: c.backdrop }]} onPress={onKeep}>
        <View
          // swallow touches so tapping the card itself doesn't dismiss it
          onStartShouldSetResponder={() => true}
          accessibilityViewIsModal
          style={[
            tw`rounded-[24px] border px-[20px] pt-[24px] pb-[26px]`,
            { width: Math.min(width - 32, 400), backgroundColor: c.card, borderColor: c.border },
          ]}
        >
          <Text numberOfLines={2} style={[tw`font-nunito-extrabold text-[20px] leading-[28px]`, { color: c.title }]}>
            {title}
          </Text>
          <Text style={[tw`font-nunito text-[14px] leading-[20px] mt-[12px]`, { color: c.body }]}>{body}</Text>

          <PillButton
            label={confirmLabel}
            onPress={onConfirm}
            backgroundColor={c.destructiveBg}
            textColor={c.destructiveText}
            style={tw`mt-[40px]`}
          />
          <PillButton
            label={keepLabel}
            onPress={onKeep}
            backgroundColor={c.keepBg}
            textColor={c.keepText}
            style={tw`mt-[12px]`}
          />
        </View>
      </Pressable>
    </Modal>
  )
}
