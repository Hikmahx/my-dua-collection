import { AvatarCircle } from '@/components/avatar/avatar-circle'
import type { AvatarConfig } from '@/constants/avatar-config'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { Pressable, View } from 'react-native'

/** The avatar with a pencil badge. Tapping it opens the picker. */
export function AvatarButton({ config, onPress }: { config: AvatarConfig; onPress: () => void }) {
  const c = useSettingsColors()
  const t = useT()

  return (
    <Pressable onPress={onPress} accessibilityRole='button' accessibilityLabel={t('avatar.edit')} style={tw`self-center mb-6`}>
      <AvatarCircle config={config} size={112} />
      <View
        style={[
          tw`absolute right-0 bottom-0 w-9 h-9 rounded-full items-center justify-center border-2`,
          { backgroundColor: c.accent, borderColor: c.body },
        ]}
      >
        <MaterialCommunityIcons name='pencil' size={18} color={c.body} />
      </View>
    </Pressable>
  )
}
