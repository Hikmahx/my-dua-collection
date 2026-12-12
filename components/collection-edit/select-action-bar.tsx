import { PillButton } from '@/components/ui/pill-button'
import { useCollectionEditColors } from '@/hooks/use-collection-edit-colors'
import { useScreenInsets } from '@/hooks/use-screen-insets'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { View } from 'react-native'

interface SelectActionBarProps {
  /** How many rows are selected. The first button is dimmed while it is 0. */
  count: number
  onRemove: () => void
  /** The first button's text. Defaults to "Remove N duas from collection". */
  removeLabel?: string
  /** How many selected duas the user added (only those can be deleted for good). The second button needs this above 0. */
  deletableCount?: number
  /** Leave out for screens that have only one action (the Dua journal): there is no second button. */
  onDelete?: () => void
}

/**
 * The bar under a list while rows are being selected. On a collection, "Remove N duas from collection" takes them out
 * of this collection only, and "Permanently remove N duas everywhere" (only when some selected dua is one the user
 * added) deletes those for good. The Dua journal has just the first button, labelled "Delete N duas" or "Delete N
 * lists". Every button asks "are you sure?" next.
 */
export function SelectActionBar({ count, onRemove, removeLabel, deletableCount = 0, onDelete }: SelectActionBarProps) {
  const c = useCollectionEditColors()
  const insets = useScreenInsets()
  const t = useT()

  return (
    <View style={[tw`px-[16px] pt-[10px]`, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      <PillButton
        label={removeLabel ?? t('list.removeFromCollection', { count })}
        onPress={onRemove}
        disabled={count === 0}
        backgroundColor={c.deleteBg}
        borderColor={c.deleteBorder}
        textColor={c.deleteText}
      />
      {onDelete && deletableCount > 0 && (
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
