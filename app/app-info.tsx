import { SettingsGroup } from '@/components/settings/settings-group'
import { SettingsRow } from '@/components/settings/settings-row'
import { BackButton } from '@/components/ui/back-button'
import { ScreenHeader } from '@/components/ui/screen-header'
import { APP_NAME } from '@/constants/settings-config'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import Constants from 'expo-constants'
import { useRouter } from 'expo-router'
import { ScrollView, Text, View } from 'react-native'

/** App information: the name and version, what the app is for, and a few facts about how it works. */
export default function AppInfoScreen() {
  const c = useSettingsColors()
  const t = useT()
  const router = useRouter()

  return (
    <View style={{ flex: 1, backgroundColor: c.body }}>
      <ScreenHeader
        title={t('about.appInfo')}
        bottomPadding={14}
        left={<BackButton onPress={() => router.back()} color={c.title} />}
        right={null}
      />

      <ScrollView contentContainerStyle={tw`pt-4 pb-10`} showsVerticalScrollIndicator={false}>
        <View style={tw`px-6 mb-6 items-center`}>
          <Text style={[tw`font-nunito-extrabold text-[22px]`, { color: c.title }]}>{APP_NAME}</Text>
          <Text style={[tw`font-nunito text-[13px] mt-[4px]`, { color: c.muted }]}>
            {t('appInfo.version', { version: Constants.expoConfig?.version ?? '1.0.0' })}
          </Text>
          <Text style={[tw`font-nunito text-[14px] leading-[21px] text-center mt-[14px]`, { color: c.title }]}>
            {t('appInfo.description')}
          </Text>
        </View>

        <SettingsGroup title={t('appInfo.howItWorks')}>
          <SettingsRow icon='wifi-off' title={t('appInfo.offline')} chevron={false} subtitle={t('appInfo.offlineHint')} />
          <SettingsRow icon='cellphone' title={t('appInfo.onDevice')} chevron={false} subtitle={t('appInfo.onDeviceHint')} />
          <SettingsRow icon='calendar-month-outline' title={t('appInfo.calendar')} chevron={false} subtitle={t('appInfo.calendarHint')} />
        </SettingsGroup>

        <Text style={[tw`font-nunito text-[12px] text-center px-6`, { color: c.muted }]}>{t('appInfo.author')}</Text>
      </ScrollView>
    </View>
  )
}
