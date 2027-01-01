import { AvatarCircle } from '@/components/avatar/avatar-circle'
import { useKindredActions } from '@/hooks/use-kindred-actions'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useT } from '@/hooks/use-t'
import { useToast } from '@/hooks/use-toast'
import { fetchBlocked } from '@/lib/block-api'
import { userName, type PersonCard } from '@/lib/kindred'
import tw from '@/lib/tailwind'
import { useFocusEffect } from 'expo-router'
import { useCallback, useState } from 'react'
import { Pressable, Text, View } from 'react-native'

/** The blocked people, each with Unblock, under the kindred list. Nothing shows when there are none. */
export function BlockedList() {
  const c = useSettingsColors()
  const t = useT()
  const toast = useToast()
  const { unblockUser } = useKindredActions()
  const [people, setPeople] = useState<PersonCard[]>([])

  useFocusEffect(
    useCallback(() => {
      // offline the section stays as it was; the screen already says loading failed
      fetchBlocked().then(setPeople, () => {})
    }, []),
  )

  const unblock = async (person: PersonCard) => {
    if (!(await unblockUser(person.id))) return toast.error(t('kindred.saveFailed'))
    setPeople((current) => current.filter((item) => item.id !== person.id))
    toast.success(t('block.unblocked', { name: userName(person) }))
  }

  if (people.length === 0) return null

  return (
    <View style={tw`pt-4`}>
      <Text style={[tw`font-nunito-extrabold text-[13px] px-6 pb-2`, { color: c.accent }]}>{t('block.title')}</Text>
      {people.map((person) => (
        <View key={person.id} style={[tw`flex-row items-center mx-6 mb-2 rounded-2xl px-4 py-3`, { backgroundColor: c.card }]}>
          <AvatarCircle config={person.avatar} size={40} />
          <Text numberOfLines={1} style={[tw`flex-1 mx-3 font-nunito-bold text-[14px]`, { color: c.title }]}>
            {userName(person)}
          </Text>
          <Pressable onPress={() => unblock(person)} hitSlop={10} accessibilityRole='button' accessibilityLabel={`${t('block.unblock')} ${userName(person)}`}>
            <Text style={[tw`font-nunito-semibold text-[13px]`, { color: c.accent }]}>{t('block.unblock')}</Text>
          </Pressable>
        </View>
      ))}
    </View>
  )
}
