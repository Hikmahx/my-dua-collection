import { AvatarCircle } from '@/components/avatar/avatar-circle'
import { KINDRED_GROUP_INFO } from '@/constants/kindred-groups'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useT } from '@/hooks/use-t'
import { userName, type KindredEntry } from '@/lib/kindred'
import tw from '@/lib/tailwind'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { Pressable, Text, View } from 'react-native'

/** One person of Manage kindred: avatar, name and their groups. Tapping it opens the editor. */
export function KindredRow({ entry, onPress }: { entry: KindredEntry; onPress: () => void }) {
  const c = useSettingsColors()
  const t = useT()
  const groups = entry.groups.length > 0 ? entry.groups.map((group) => t(KINDRED_GROUP_INFO[group].labelKey)).join(' · ') : t('kindred.noGroups')

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole='button'
      accessibilityLabel={`${userName(entry.user)}, ${groups}`}
      style={({ pressed }) => [tw`flex-row items-center mx-6 mb-2 rounded-2xl px-4 py-3`, { backgroundColor: c.card, opacity: pressed ? 0.8 : 1 }]}
    >
      <AvatarCircle config={entry.user.avatar} size={44} />
      <View style={tw`flex-1 mx-3`}>
        <Text numberOfLines={1} style={[tw`font-nunito-bold text-[14px]`, { color: c.title }]}>
          {userName(entry.user)}
        </Text>
        <Text numberOfLines={1} style={[tw`font-nunito text-[12px] mt-[2px]`, { color: c.muted }]}>
          {groups}
        </Text>
      </View>
      <MaterialCommunityIcons name='chevron-right' size={20} color={c.muted} />
    </Pressable>
  )
}
