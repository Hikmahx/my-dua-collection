import { SettingsGroup } from '@/components/settings/settings-group'
import { SettingsRow } from '@/components/settings/settings-row'
import { BackButton } from '@/components/ui/back-button'
import { ScreenHeader } from '@/components/ui/screen-header'
import { hasOwnScreen, getTopicHref } from '@/constants/explore-topics'
import { useAppLanguage } from '@/hooks/use-localized-data'
import { useOccasionCalendar, type OccasionCalendarEntry } from '@/hooks/use-occasion-calendar'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useT } from '@/hooks/use-t'
import { formatDate } from '@/lib/format-date'
import { formatHijri } from '@/lib/hijri'
import tw from '@/lib/tailwind'
import { useRouter } from 'expo-router'
import { ScrollView, Text, View } from 'react-native'

/**
 * Special occasions: every occasion of the next 12 months with its dates (Hijri and Gregorian) and how far away it is,
 * the ones on now first. Tapping one opens its Explore articles. It follows the Hijri date adjustment of Settings.
 */
export default function SpecialOccasionsScreen() {
  const c = useSettingsColors()
  const t = useT()
  const router = useRouter()
  const language = useAppLanguage()
  const entries = useOccasionCalendar()

  const dates = ({ startsOn, endsOn, occasion }: OccasionCalendarEntry) => {
    if (occasion.window.fromDay === occasion.window.toDay) return formatDate(startsOn, language)
    const sameYear = startsOn.getFullYear() === endsOn.getFullYear()
    return t('calendar.range', { from: formatDate(startsOn, language, !sameYear), to: formatDate(endsOn, language) })
  }

  const countdown = ({ isOn, daysUntil }: OccasionCalendarEntry) =>
    isOn ? t('calendar.onNow') : daysUntil === 1 ? t('calendar.tomorrow') : t('calendar.inDays', { count: daysUntil })

  return (
    <View style={{ flex: 1, backgroundColor: c.body }}>
      <ScreenHeader title={t('calendar.title')} bottomPadding={14} left={<BackButton onPress={() => router.back()} color={c.title} />} right={null} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={tw`pt-2 pb-10`}>
        <SettingsGroup title={t('calendar.group')}>
          {entries.map((entry) => (
            <SettingsRow
              key={entry.occasion.id}
              icon={entry.occasion.badge === 'season' ? 'calendar-range' : 'calendar-star'}
              title={entry.occasion.explore.label}
              subtitle={`${formatHijri(entry.hijriStart)}\n${dates(entry)}`}
              chevron
              control={
                <Text style={[tw`font-nunito-bold text-[12px]`, { color: entry.isOn ? c.accent : c.muted }]}>{countdown(entry)}</Text>
              }
              onPress={() =>
                router.push(
                  hasOwnScreen(entry.occasion.explore)
                    ? getTopicHref(entry.occasion.explore)
                    : { pathname: '/occasion/[topic]', params: { topic: entry.occasion.explore.id } },
                )
              }
            />
          ))}
        </SettingsGroup>

        <Text style={[tw`font-nunito text-[11px] leading-[16px] px-6`, { color: c.muted }]}>{t('calendar.footnote')}</Text>
      </ScrollView>
    </View>
  )
}
