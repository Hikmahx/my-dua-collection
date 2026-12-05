import { themeColors } from '@/constants/theme-colors'
import { SUPPORT_EMAIL } from '@/constants/settings-config'
import tw from '@/lib/tailwind'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import type { ErrorBoundaryProps } from 'expo-router'
import { useEffect } from 'react'
import { Linking, Pressable, Text, useColorScheme, View } from 'react-native'

/**
 * What the app shows instead of a blank screen when a screen crashes while drawing (expo-router uses it as the
 * `ErrorBoundary` of the root layout, see app/_layout.tsx). It sits outside the app's providers, so it uses nothing
 * from them: plain text and the phone's own light or dark setting. "Try again" draws the screen again.
 * It only catches errors made while drawing; an error inside a button handler or a request is not caught here.
 */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const isDark = useColorScheme() !== 'light'

  useEffect(() => {
    // the one place to send crashes to a reporting service later
    console.error('Screen crashed:', error)
  }, [error])

  const text = isDark ? '#FFFFFF' : themeColors.darkText
  const muted = isDark ? 'rgba(255,255,255,0.7)' : 'rgba(26,26,26,0.7)'

  return (
    <View
      style={[
        tw`flex-1 items-center justify-center px-8`,
        { backgroundColor: isDark ? themeColors.veryDarkBg : '#FFFFFF' },
      ]}
    >
      <MaterialCommunityIcons name='alert-circle-outline' size={56} color={themeColors.brightGold} />
      <Text style={[tw`text-[20px] font-bold mt-[16px] text-center`, { color: text }]}>Something went wrong</Text>
      <Text style={[tw`text-[14px] leading-[21px] text-center mt-[8px]`, { color: muted }]}>
        The app ran into a problem. Your duas and collections are safe on your phone. Try again, and if it keeps
        happening, contact support.
      </Text>
      {__DEV__ && (
        <Text style={[tw`text-[12px] text-center mt-[12px]`, { color: muted }]} numberOfLines={4}>
          {error.message}
        </Text>
      )}

      <Pressable
        onPress={retry}
        accessibilityRole='button'
        style={tw`mt-[24px] rounded-full px-[28px] py-[13px] bg-bright-gold`}
      >
        <Text style={tw`text-[15px] font-bold text-dark-text`}>Try again</Text>
      </Pressable>
      <Pressable
        onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
        accessibilityRole='link'
        hitSlop={8}
        style={tw`mt-[16px]`}
      >
        <Text style={[tw`text-[14px]`, { color: text }]}>Contact support</Text>
      </Pressable>
    </View>
  )
}
