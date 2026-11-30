import { PillButton } from '@/components/ui/pill-button'
import { MAX_COLLECTION_NAME_LENGTH, type UserCollection } from '@/constants/collections'
import { useCollectionEditColors } from '@/hooks/use-collection-edit-colors'
import { useT } from '@/hooks/use-t'
import { isCollectionNameTaken } from '@/lib/collection-utils'
import tw from '@/lib/tailwind'
import { useEffect, useState } from 'react'
import { KeyboardAvoidingView, Modal, Platform, Pressable, Text, TextInput, useWindowDimensions, View } from 'react-native'

interface RenameCollectionDialogProps {
  visible: boolean
  collectionId: string
  currentName: string
  /** The user's collections: a name another one already has (or a pre-made one has) is refused. */
  userCollections: UserCollection[]
  onSave: (name: string) => void
  onCancel: () => void
}

/** A small dialog to rename a collection the user made. The name cannot be empty or one that is already taken. */
export function RenameCollectionDialog({
  visible,
  collectionId,
  currentName,
  userCollections,
  onSave,
  onCancel,
}: RenameCollectionDialogProps) {
  const c = useCollectionEditColors()
  const { width } = useWindowDimensions()
  const t = useT()
  const [name, setName] = useState(currentName)

  // opened again: start from the current name
  useEffect(() => {
    if (visible) setName(currentName)
  }, [visible, currentName])

  const trimmed = name.trim()
  // this collection's own name is not "taken" (so only changing the capitals is fine)
  const others = userCollections.filter((collection) => collection.id !== collectionId)
  const taken = trimmed.length > 0 && isCollectionNameTaken(trimmed, others)
  const canSave = trimmed.length > 0 && !taken

  const save = () => {
    if (canSave) onSave(trimmed)
  }

  return (
    <Modal visible={visible} transparent animationType='fade' statusBarTranslucent onRequestClose={onCancel}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[tw`flex-1 items-center justify-center`, { backgroundColor: c.dialog.backdrop }]}
      >
        <Pressable style={tw`absolute inset-0`} onPress={onCancel} accessibilityLabel={t('common.close')} />
        <View
          accessibilityViewIsModal
          style={[
            tw`rounded-[24px] border px-[20px] pt-[24px] pb-[24px]`,
            { width: Math.min(width - 32, 400), backgroundColor: c.dialog.card, borderColor: c.dialog.border },
          ]}
        >
          <Text style={[tw`font-nunito-extrabold text-[20px] leading-[28px]`, { color: c.dialog.title }]}>
            {t('renameCollection.title')}
          </Text>

          <TextInput
            value={name}
            onChangeText={setName}
            maxLength={MAX_COLLECTION_NAME_LENGTH}
            placeholder={t('editCollection.nameLabel')}
            placeholderTextColor={c.muted}
            autoFocus
            returnKeyType='done'
            onSubmitEditing={save}
            accessibilityLabel={t('editCollection.nameLabel')}
            style={[
              tw`h-[44px] rounded-[12px] border px-[12px] mt-[16px] font-nunito text-[14px]`,
              { backgroundColor: c.row, borderColor: taken ? c.deleteText : c.inputBorder, color: c.text },
            ]}
          />
          {taken && (
            <Text style={[tw`font-nunito text-[12px] leading-[16px] mt-[6px]`, { color: c.deleteText }]}>
              {t('newCollection.nameTaken')}
            </Text>
          )}

          <PillButton
            label={t('renameCollection.save')}
            onPress={save}
            disabled={!canSave}
            backgroundColor={c.saveBg}
            textColor={c.saveText}
            style={tw`mt-[24px]`}
          />
          <PillButton
            label={t('common.cancel')}
            onPress={onCancel}
            backgroundColor={c.dialog.keepBg}
            textColor={c.dialog.keepText}
            style={tw`mt-[12px]`}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
