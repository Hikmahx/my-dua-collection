import { OccasionPopupCard } from '@/components/ui/occasion-popup-card'
import { useLocalizedData } from '@/hooks/use-localized-data'
import { useSpecialOccasions } from '@/hooks/use-special-occasions'
import { useT } from '@/hooks/use-t'
import { occasionText } from '@/lib/reminders/build-reminders'
import { getOccasionIconKey } from '@/lib/special-occasions'
import { useLocalSearchParams } from 'expo-router'

/**
 * The pop-up of a special occasion, in two kinds (see `getDuePopup` in lib/special-occasions.ts):
 * - the countdown ("Ramadan is near, 7 days until Ramadan"), when `days` is given;
 * - the celebration on the day itself ("Ramadan Mubarak"), without `days`. It says what the notification of that day says.
 * It opens when the app is opened on such a day, or when the notification of that day is tapped (see
 * use-occasion-popup-prompt.ts and use-notification-routing.ts).
 */
export default function OccasionPopupScreen() {
  const { occasion: occasionId, days: daysParam } = useLocalSearchParams<{ occasion: string; days?: string }>()
  const t = useT()
  const { active } = useSpecialOccasions()
  const { special } = useLocalizedData()

  const occasion = special.find((item) => item.id === occasionId)
  if (!occasion) return null
  const iconKey = getOccasionIconKey(occasion)
  const name = occasion.explore.label

  if (daysParam === undefined) {
    if (!occasion.celebration) return null
    const text = occasionText(occasion.celebration.occasion, 0, t)
    return <OccasionPopupCard iconKey={iconKey} title={text.title} message={text.body} dismissLabel={t('common.close')} />
  }

  const days = Number(daysParam)
  if (!occasion.countdown || !Number.isInteger(days) || days < 1) return null
  // the collection is only there once the occasion is on (2 days before), and only when it has one
  const collectionReady = !!occasion.collection && active.some((item) => item.id === occasion.id)
  return (
    <OccasionPopupCard
      iconKey={iconKey}
      title={t('special.countdown.title', { name })}
      count={{ value: days, label: t('special.countdown.until', { days, name }) }}
      message={`${occasion.countdown.message}${collectionReady ? `\n${t('special.countdown.ready', { name })}` : ''}`}
      dismissLabel={t('special.countdown.notNow')}
    />
  )
}
