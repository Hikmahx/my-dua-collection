import { useCollectionEditColors } from '@/hooks/use-collection-edit-colors'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import type { ReactNode } from 'react'
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, useWindowDimensions, View } from 'react-native'

interface DialogCardProps {
  visible: boolean
  /** Tapping outside the card, or the back button. */
  onClose: () => void
  children: ReactNode
}

/**
 * The card every Edit collection dialog sits in (rename, delete, remove duas, permanent delete): a dimmed backdrop
 * that closes it, a rounded card, and a body that scrolls when it is tall or the keyboard is up.
 */
export function DialogCard({ visible, onClose, children }: DialogCardProps) {
  const c = useCollectionEditColors().dialog
  const { width, height } = useWindowDimensions()
  const t = useT()

  return (
    <Modal visible={visible} transparent animationType='fade' statusBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[tw`flex-1 items-center justify-center`, { backgroundColor: c.backdrop }]}
      >
        <Pressable style={tw`absolute inset-0`} onPress={onClose} accessibilityLabel={t('common.close')} />
        <View
          accessibilityViewIsModal
          style={[
            tw`rounded-[24px] border pt-[24px] pb-[24px]`,
            { width: Math.min(width - 32, 400), maxHeight: height * 0.85, backgroundColor: c.card, borderColor: c.border },
          ]}
        >
          <ScrollView keyboardShouldPersistTaps='handled' contentContainerStyle={tw`px-[20px]`} bounces={false}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
