import { BottomSheet } from '@/components/ui/bottom-sheet'
import { useCollectionEditColors } from '@/hooks/use-collection-edit-colors'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import type { FilterMenuIconName } from '@/lib/types'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { Pressable, ScrollView, Text, View } from 'react-native'

interface EditCollectionSheetProps {
  visible: boolean
  onClose: () => void
  /** Reordering needs at least two duas. */
  canReorder: boolean
  /** Selecting needs at least one dua. */
  canSelect: boolean
  /** Editing needs at least one dua the user added (pre-made duas are read only). */
  canEditDua: boolean
  onReorder: () => void
  onAdd: () => void
  onSelect: () => void
  onEditDua: () => void
  onRename: () => void
  onDelete: () => void
}

interface SheetRowProps {
  icon: FilterMenuIconName
  label: string
  hint: string
  onPress: () => void
  disabled?: boolean
  destructive?: boolean
}

function SheetRow({ icon, label, hint, onPress, disabled = false, destructive = false }: SheetRowProps) {
  const c = useCollectionEditColors()

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole='button'
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        tw`flex-row items-center py-[12px]`,
        { opacity: disabled ? 0.4 : pressed ? 0.7 : 1 },
      ]}
    >
      <View
        style={[
          tw`w-[40px] h-[40px] rounded-full items-center justify-center`,
          { backgroundColor: destructive ? c.deleteBg : c.sheet.iconBg },
        ]}
      >
        <MaterialCommunityIcons name={icon} size={20} color={destructive ? c.deleteText : c.sheet.icon} />
      </View>
      <View style={tw`flex-1 ml-[14px]`}>
        <Text style={[tw`font-nunito-semibold text-[15px] leading-[20px]`, { color: destructive ? c.deleteText : c.sheet.text }]}>
          {label}
        </Text>
        <Text style={[tw`font-nunito text-[12px] leading-[16px]`, { color: c.sheet.muted }]}>{hint}</Text>
      </View>
    </Pressable>
  )
}

/**
 * The bottom sheet behind "Edit collection" in the Collection screen's menu: Reorder duas, Add duas, Edit a dua, Select duas (to
 * remove them), Rename collection and Delete collection. It only says which one was picked; the Collection screen
 * does the work. Only collections the user made get this sheet.
 */
export function EditCollectionSheet({
  visible,
  onClose,
  canReorder,
  canSelect,
  canEditDua,
  onReorder,
  onAdd,
  onSelect,
  onEditDua,
  onRename,
  onDelete,
}: EditCollectionSheetProps) {
  const c = useCollectionEditColors()
  const t = useT()

  return (
    <BottomSheet visible={visible} onClose={onClose} backgroundColor={c.sheet.background} handleColor={c.sheet.handle}>
      <ScrollView bounces={false} showsVerticalScrollIndicator={false} contentContainerStyle={tw`px-[20px] pt-[6px] pb-[8px]`}>
        <Text style={[tw`font-nunito-bold text-[18px] mb-[6px]`, { color: c.sheet.title }]}>{t('editSheet.title')}</Text>

        <SheetRow
          icon='swap-vertical'
          label={t('editSheet.reorder')}
          hint={t('editSheet.reorderHint')}
          onPress={onReorder}
          disabled={!canReorder}
        />
        <SheetRow icon='plus' label={t('editSheet.add')} hint={t('editSheet.addHint')} onPress={onAdd} />
        <SheetRow
          icon='text-box-edit-outline'
          label={t('editSheet.editDua')}
          hint={t('editSheet.editDuaHint')}
          onPress={onEditDua}
          disabled={!canEditDua}
        />
        <SheetRow
          icon='checkbox-multiple-marked-outline'
          label={t('editSheet.select')}
          hint={t('editSheet.selectHint')}
          onPress={onSelect}
          disabled={!canSelect}
        />
        <SheetRow
          icon='pencil-outline'
          label={t('editSheet.rename')}
          hint={t('editSheet.renameHint')}
          onPress={onRename}
        />

        <View style={[tw`mt-[4px] pt-[4px] border-t`, { borderColor: c.sheet.divider }]}>
          <SheetRow
            icon='trash-can-outline'
            label={t('editSheet.delete')}
            hint={t('editSheet.deleteHint')}
            onPress={onDelete}
            destructive
          />
        </View>
      </ScrollView>
    </BottomSheet>
  )
}
