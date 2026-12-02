import { CollectionIcon } from '@/components/icons/collection-icons'
import { GoldButton } from '@/components/ui/gold-button'
import { themeColors } from '@/constants/theme-colors'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { useSpecialOccasions } from '@/hooks/use-special-occasions'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { SPECIAL_OCCASIONS } from '@/lib/special-occasions'
import { Feather } from '@expo/vector-icons'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native'

/**
 * The countdown pop-up ("Ramadan is near, 7 days until Ramadan"). It opens when the app is opened on a countdown day, or
 * when a Ramadan or Dhul Hijjah countdown notification is tapped (see use-occasion-countdown-prompt.ts and
 * use-notification-routing.ts). "Explore Related Topics" goes to Explore, where the occasion's block is.
 */
export default function OccasionCountdownScreen() {
  const { occasion: occasionId, days: daysParam } = useLocalSearchParams<{ occasion: string; days: string }>()
  const isDark = useColorScheme() === 'dark'
  const router = useRouter()
  const t = useT()
  const { width } = useWindowDimensions()
  const { active } = useSpecialOccasions()

  const occasion = SPECIAL_OCCASIONS.find((item) => item.id === occasionId)
  const days = Number(daysParam)
  if (!occasion?.countdown || !Number.isInteger(days) || days < 1) return null

  const name = occasion.explore.label
  const textColor = isDark ? 'text-white' : 'text-dark-text'
  const mutedColor = isDark ? 'text-light-grayish-text-muted' : 'text-dark-grayish-text'
  // the collection is only there once the occasion is on, which can be later than the first countdowns
  const collectionReady = active.some((item) => item.id === occasion.id)

  return (
    <View style={[tw`flex-1 items-center justify-center`, { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={() => router.back()} accessibilityLabel={t('common.close')} />

      <View
        style={[
          tw`rounded-[24px] px-[24px] pt-[26px] pb-[20px] items-center border ${
            isDark ? 'bg-very-dark-bg border-white/10' : 'bg-white border-black/5'
          }`,
          { width: Math.min(width - 48, 400) },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          accessibilityLabel={t('common.close')}
          style={tw`absolute right-[18px] top-[18px]`}
        >
          <Feather name='x' size={22} color={isDark ? '#FFFFFF' : '#1A1A1A'} />
        </Pressable>

        <CollectionIcon name={occasion.collection.iconKey} color={themeColors.brightGold} size={44} />
        <Text style={tw`font-nunito-bold text-[20px] mt-[16px] ${textColor}`}>
          {t('special.countdown.title', { name })}
        </Text>
        <Text style={[tw`font-nunito-extrabold text-bright-gold mt-[6px]`, { fontSize: 76, lineHeight: 88 }]}>{days}</Text>
        <Text style={tw`font-nunito text-[15px] ${textColor}`}>{t('special.countdown.until', { days, name })}</Text>

        <Text style={tw`font-nunito text-[14px] leading-[20px] text-center mt-[22px] ${mutedColor}`}>
          {occasion.countdown.message}
          {collectionReady ? `\n${t('special.countdown.ready', { name })}` : ''}
        </Text>

        <GoldButton
          label={t('special.countdown.explore')}
          onPress={() => router.dismissTo('/explore')}
          style={tw`self-stretch mt-[24px] h-[50px]`}
        />
        <Pressable onPress={() => router.back()} hitSlop={8} style={tw`mt-[16px]`}>
          <Text style={tw`font-nunito text-[14px] ${textColor}`}>{t('special.countdown.notNow')}</Text>
        </Pressable>

        <Text style={tw`font-nunito text-[11px] text-center mt-[20px] ${mutedColor}`}>
          {t('special.countdown.moonNote')}
        </Text>
      </View>
    </View>
  )
}
