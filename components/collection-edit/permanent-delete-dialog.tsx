import { DialogCard } from '@/components/collection-edit/dialog-card'
import { PillButton } from '@/components/ui/pill-button'
import { useCollectionEditColors } from '@/hooks/use-collection-edit-colors'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { useEffect, useState } from 'react'
import { Text, TextInput } from 'react-native'

interface PermanentDeleteDialogProps {
  visible: boolean
  collectionName: string
  /** How many of the selected duas the user added: these are deleted for good. */
  deleteCount: number
  /** How many selected duas are pre-made: they can only leave this collection. */
  premadeCount: number
  /** How many other collections lose a dua. */
  otherCollectionCount: number
  /** Names of the other collections that would be left empty (so they are deleted too). */
  emptiedCollectionNames: string[]
  /** Everything in this collection is selected: it is deleted too. */
  deletesThisCollection: boolean
  onConfirm: () => void
  onCancel: () => void
}

/**
 * The last check before duas the user added are deleted for good. It says what goes (the duas, their place in
 * other collections, and any collection that ends up empty), what stays (pre-made duas, copies other people
 * already accepted), and only enables the red button once the user has typed the confirmation word.
 */
export function PermanentDeleteDialog({
  visible,
  collectionName,
  deleteCount,
  premadeCount,
  otherCollectionCount,
  emptiedCollectionNames,
  deletesThisCollection,
  onConfirm,
  onCancel,
}: PermanentDeleteDialogProps) {
  const c = useCollectionEditColors()
  const t = useT()
  const [typed, setTyped] = useState('')
  const word = t('permanentDelete.confirmWord')

  // opened again: start with an empty box
  useEffect(() => {
    if (visible) setTyped('')
  }, [visible])

  const confirmed = typed.trim().toLowerCase() === word.toLowerCase()
  const confirm = () => {
    if (confirmed) onConfirm()
  }

  const line = [tw`font-nunito text-[14px] leading-[20px] mt-[10px]`, { color: c.dialog.body }]

  return (
    <DialogCard visible={visible} onClose={onCancel}>
      <Text style={[tw`font-nunito-extrabold text-[20px] leading-[28px]`, { color: c.dialog.title }]}>
        {deleteCount === 1 ? t('permanentDelete.titleOne') : t('permanentDelete.titleMany', { count: deleteCount })}
      </Text>
      <Text style={line}>{deleteCount === 1 ? t('permanentDelete.bodyOne') : t('permanentDelete.bodyMany')}</Text>

      {premadeCount > 0 && <Text style={line}>{t('permanentDelete.premade', { count: premadeCount })}</Text>}
      {otherCollectionCount > 0 && (
        <Text style={line}>{t('permanentDelete.otherCollections', { count: otherCollectionCount })}</Text>
      )}
      {emptiedCollectionNames.length > 0 && (
        <Text style={line}>
          {t('permanentDelete.emptied', {
            count: emptiedCollectionNames.length,
            names: emptiedCollectionNames.join(', '),
          })}
        </Text>
      )}
      {deletesThisCollection && <Text style={line}>{t('permanentDelete.thisCollection', { name: collectionName })}</Text>}
      <Text style={line}>{t('permanentDelete.shared')}</Text>

      <Text style={[tw`font-nunito-semibold text-[13px] mt-[20px]`, { color: c.dialog.title }]}>
        {t('permanentDelete.typePrompt', { word })}
      </Text>
      <TextInput
        value={typed}
        onChangeText={setTyped}
        autoCapitalize='none'
        autoCorrect={false}
        returnKeyType='done'
        onSubmitEditing={confirm}
        placeholder={word}
        placeholderTextColor={c.muted}
        accessibilityLabel={t('permanentDelete.typePrompt', { word })}
        style={[
          tw`h-[44px] rounded-[12px] border px-[12px] mt-[8px] font-nunito text-[14px]`,
          { backgroundColor: c.row, borderColor: c.inputBorder, color: c.text },
        ]}
      />

      <PillButton
        label={t('permanentDelete.confirm')}
        onPress={confirm}
        disabled={!confirmed}
        backgroundColor={c.dialog.destructiveBg}
        textColor={c.dialog.destructiveText}
        style={tw`mt-[24px]`}
      />
      <PillButton
        label={t('permanentDelete.keep')}
        onPress={onCancel}
        backgroundColor={c.dialog.keepBg}
        textColor={c.dialog.keepText}
        style={tw`mt-[12px]`}
      />
    </DialogCard>
  )
}
