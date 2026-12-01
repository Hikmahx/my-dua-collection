import { PillButton } from '@/components/ui/pill-button'
import { useCollectionEditColors } from '@/hooks/use-collection-edit-colors'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

interface SelectActionBarProps {
  /** How many duas are selected. The first button is dimmed while it is 0. */
  count: number
  /** How many of them the user added (only those can be deleted for good). The second button is only shown when it is above 0. */
  deletableCount: number
  onRemove: () => void
  onDelete: () => void
}

/**
 * The bar under the list while duas are being selected. "Remove N duas from collection" takes them out of this
 * collection only; "Permanently remove N duas everywhere" (only when some selected dua is one the user added)
 * deletes those for good. Both ask "are you sure?" next.
 */
export function SelectActionBar({ count, deletableCount, onRemove, onDelete }: SelectActionBarProps) {
  const c = useCollectionEditColors()
  const insets = useSafeAreaInsets()
  const t = useT()

  return (
    <View style={[tw`px-[16px] pt-[10px]`, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      <PillButton
        label={t('list.removeFromCollection', { count })}
        onPress={onRemove}
        disabled={count === 0}
        backgroundColor={c.deleteBg}
        borderColor={c.deleteBorder}
        textColor={c.deleteText}
      />
      {deletableCount > 0 && (
        <PillButton
          label={t('list.deleteEverywhere', { count: deletableCount })}
          onPress={onDelete}
          backgroundColor={c.dialog.destructiveBg}
          textColor={c.dialog.destructiveText}
          style={tw`mt-[10px]`}
        />
      )}
    </View>
  )
}
