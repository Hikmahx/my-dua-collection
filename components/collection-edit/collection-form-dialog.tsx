import { DialogCard } from '@/components/collection-edit/dialog-card'
import type { CollectionIconKey } from '@/components/icons/collection-icons'
import { CollectionIconPicker } from '@/components/ui/collection-icon-picker'
import { PillButton } from '@/components/ui/pill-button'
import { MAX_COLLECTION_NAME_LENGTH, NEW_COLLECTION_ICON_KEY, type UserCollection } from '@/constants/collections'
import { useCollectionEditColors } from '@/hooks/use-collection-edit-colors'
import { useCollections } from '@/hooks/use-collections'
import { useT } from '@/hooks/use-t'
import { validateCollectionName } from '@/lib/collection-utils'
import tw from '@/lib/tailwind'
import { useEffect, useState } from 'react'
import { Text, TextInput, View } from 'react-native'

export interface CollectionFormValues {
  name: string
  iconKey: CollectionIconKey
}

interface CollectionFormDialogProps {
  visible: boolean
  /** The collection being edited. Leave it out to make a new one. */
  collection?: Pick<UserCollection, 'id' | 'name' | 'iconKey'>
  /** Names that are taken too, though they do not exist yet (collections made in the same form and not saved). */
  pendingNames?: string[]
  /** Gets the cleaned-up name and the chosen icon. */
  onSave: (values: CollectionFormValues) => void
  onCancel: () => void
}

/**
 * The one dialog for a collection's name and icon: it makes a new collection (the "+" of the add-dua form, "New
 * collection" in the Save to collection and accept-a-dua sheets) and edits one the user made (Edit collection >
 * name and icon). It only collects the values; the caller decides what saving does. The name cannot be empty or one
 * that is already taken (see `validateCollectionName`).
 */
export function CollectionFormDialog({ visible, collection, pendingNames = [], onSave, onCancel }: CollectionFormDialogProps) {
  const c = useCollectionEditColors()
  const t = useT()
  const { userCollections } = useCollections()
  const [name, setName] = useState('')
  const [iconKey, setIconKey] = useState<CollectionIconKey>(NEW_COLLECTION_ICON_KEY)

  // opened again: start from the collection's name and icon (or empty, with the default icon, for a new one)
  useEffect(() => {
    if (!visible) return
    setName(collection?.name ?? '')
    setIconKey(collection?.iconKey ?? NEW_COLLECTION_ICON_KEY)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the dialog opens
  }, [visible])

  // a collection's own name is not "taken" (so only changing the capitals, or only the icon, is fine)
  const others = userCollections.filter((other) => other.id !== collection?.id)
  const result = validateCollectionName(name, others, pendingNames)
  const taken = result.error === 'taken'

  const save = () => {
    if (result.name) onSave({ name: result.name, iconKey })
  }

  return (
    <DialogCard visible={visible} onClose={onCancel}>
      <Text style={[tw`font-nunito-extrabold text-[20px] leading-[28px]`, { color: c.dialog.title }]}>
        {t(collection ? 'collectionForm.editTitle' : 'collectionForm.createTitle')}
      </Text>

      <TextInput
        value={name}
        onChangeText={setName}
        maxLength={MAX_COLLECTION_NAME_LENGTH}
        placeholder={t('newCollection.placeholder')}
        placeholderTextColor={c.muted}
        autoFocus
        returnKeyType='done'
        onSubmitEditing={save}
        accessibilityLabel={t('newCollection.placeholder')}
        style={[
          tw`h-[48px] rounded-[12px] border px-[12px] mt-[16px] font-nunito text-[14px]`,
          { backgroundColor: c.row, borderColor: taken ? c.deleteText : c.inputBorder, color: c.text },
        ]}
      />
      {taken && (
        <Text style={[tw`font-nunito text-[12px] leading-[16px] mt-[6px]`, { color: c.deleteText }]}>
          {t('newCollection.nameTaken')}
        </Text>
      )}

      <View style={tw`mt-[12px]`}>
        <CollectionIconPicker value={iconKey} onChange={setIconKey} />
      </View>

      <PillButton
        label={t(collection ? 'collectionForm.save' : 'newCollection.create')}
        onPress={save}
        disabled={!result.name}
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
    </DialogCard>
  )
}
