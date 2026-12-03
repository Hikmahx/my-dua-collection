import { CollectionIcon, type CollectionIconKey } from '@/components/icons/collection-icons'
import { GoldButton } from '@/components/ui/gold-button'
import { themeColors } from '@/constants/theme-colors'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { Feather } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native'

interface OccasionPopupCardProps {
  iconKey: CollectionIconKey
  title: string
  /** The big number of a countdown and the words after it ("days until Ramadan"). A celebration has none. */
  count?: { value: number; label: string }
  message: string
  dismissLabel: string
}

/**
 * The pop-up of a special occasion, over a dimmed screen: an icon, a title, the countdown (when it is one), a message,
 * "Explore Related Topics" (goes to Explore, where the occasion's block is) and a way to close it. The countdown and the
 * celebration are this same card with different texts (see app/occasion-popup.tsx).
 */
export function OccasionPopupCard({ iconKey, title, count, message, dismissLabel }: OccasionPopupCardProps) {
  const isDark = useColorScheme() === 'dark'
  const router = useRouter()
  const t = useT()
  const { width } = useWindowDimensions()

  const textColor = isDark ? 'text-white' : 'text-dark-text'
  const mutedColor = isDark ? 'text-light-grayish-text-muted' : 'text-dark-grayish-text'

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

        <CollectionIcon name={iconKey} color={themeColors.brightGold} size={44} />
        <Text style={tw`font-nunito-bold text-[20px] mt-[16px] text-center ${textColor}`}>{title}</Text>
        {count && (
          <>
            <Text style={[tw`font-nunito-extrabold text-bright-gold mt-[6px]`, { fontSize: 76, lineHeight: 88 }]}>
              {count.value}
            </Text>
            <Text style={tw`font-nunito text-[15px] ${textColor}`}>{count.label}</Text>
          </>
        )}

        <Text style={tw`font-nunito text-[14px] leading-[20px] text-center mt-[22px] ${mutedColor}`}>{message}</Text>

        <GoldButton
          label={t('special.countdown.explore')}
          onPress={() => router.dismissTo('/explore')}
          style={tw`self-stretch mt-[24px] h-[50px]`}
        />
        <Pressable onPress={() => router.back()} hitSlop={8} style={tw`mt-[16px]`}>
          <Text style={tw`font-nunito text-[14px] ${textColor}`}>{dismissLabel}</Text>
        </Pressable>

        <Text style={tw`font-nunito text-[11px] text-center mt-[20px] ${mutedColor}`}>
          {t('special.countdown.moonNote')}
        </Text>
      </View>
    </View>
  )
}
