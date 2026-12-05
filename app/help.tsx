import { SettingsGroup } from '@/components/settings/settings-group'
import { BackButton } from '@/components/ui/back-button'
import { ScreenHeader } from '@/components/ui/screen-header'
import { HELP_TOPICS } from '@/constants/help-topics'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'

/** Help: the questions people ask most (constants/help-topics.ts), each opening to its answer. One is open at a time. */
export default function HelpScreen() {
  const c = useSettingsColors()
  const t = useT()
  const router = useRouter()
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <View style={{ flex: 1, backgroundColor: c.body }}>
      <ScreenHeader
        title={t('about.help')}
        bottomPadding={14}
        left={<BackButton onPress={() => router.back()} color={c.title} />}
        right={null}
      />

      <ScrollView contentContainerStyle={tw`pt-4 pb-10`} showsVerticalScrollIndicator={false}>
        <SettingsGroup title={t('help.questions')}>
          {HELP_TOPICS.map((topic) => {
            const open = topic.id === openId
            return (
              <Pressable
                key={topic.id}
                onPress={() => setOpenId(open ? null : topic.id)}
                accessibilityRole='button'
                accessibilityState={{ expanded: open }}
                style={tw`py-[15px]`}
              >
                <View style={tw`flex-row items-center`}>
                  <Text style={[tw`flex-1 pr-2 font-nunito-semibold text-[14px]`, { color: c.title }]}>
                    {topic.question}
                  </Text>
                  <MaterialCommunityIcons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={c.muted} />
                </View>
                {open && (
                  <Text style={[tw`font-nunito text-[13px] leading-[19px] mt-[8px]`, { color: c.muted }]}>
                    {topic.answer}
                  </Text>
                )}
              </Pressable>
            )
          })}
        </SettingsGroup>
      </ScrollView>
    </View>
  )
}
