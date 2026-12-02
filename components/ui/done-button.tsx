import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { Pressable, Text } from 'react-native'

/** The "Done" at the top right of a screen while it is being reordered: it goes back to the normal screen. */
export function DoneButton({ onPress, color }: { onPress: () => void; color: string }) {
  const t = useT()
  return (
    <Pressable onPress={onPress} hitSlop={12} accessibilityRole='button' accessibilityLabel={t('list.doneReordering')}>
      <Text style={[tw`font-nunito-semibold text-[13px]`, { color }]}>{t('common.done')}</Text>
    </Pressable>
  )
}
