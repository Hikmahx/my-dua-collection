import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { Pressable, Text } from 'react-native'

/** The "Cancel" at the top right of a screen while its rows are being selected: it leaves select mode. */
export function CancelButton({ onPress, color }: { onPress: () => void; color: string }) {
  const t = useT()
  return (
    <Pressable onPress={onPress} hitSlop={12} accessibilityRole='button' accessibilityLabel={t('common.cancel')}>
      <Text style={[tw`font-nunito-semibold text-[13px]`, { color }]}>{t('common.cancel')}</Text>
    </Pressable>
  )
}
