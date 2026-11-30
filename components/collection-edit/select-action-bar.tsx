import { PillButton } from '@/components/ui/pill-button'
import { useCollectionEditColors } from '@/hooks/use-collection-edit-colors'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

interface SelectActionBarProps {
  /** How many duas are selected. The button is dimmed while it is 0. */
  count: number
  onRemove: () => void
}

/** The bar under the list while duas are being selected: one red "Remove N duas" button (it asks "are you sure?" next). */
export function SelectActionBar({ count, onRemove }: SelectActionBarProps) {
  const c = useCollectionEditColors()
  const insets = useSafeAreaInsets()
  const t = useT()

  return (
    <View style={[tw`px-[16px] pt-[10px]`, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      <PillButton
        label={t('list.removeSelected', { count })}
        onPress={onRemove}
        disabled={count === 0}
        backgroundColor={c.deleteBg}
        borderColor={c.deleteBorder}
        textColor={c.deleteText}
      />
    </View>
  )
}
