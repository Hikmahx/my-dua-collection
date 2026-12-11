import { themeColors } from '@/constants/theme-colors'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useT } from '@/hooks/use-t'
import { useUnreadCount } from '@/hooks/use-unread-count'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { Pressable, Text, View } from 'react-native'

const BADGE_SIZE = 18
const RING = 2

/**
 * The bell for a screen header: opens the notification centre. When something is unread, a small red badge with the
 * number sits on its top right corner (9+ for ten or more), with a ring in the screen's colour so it stands out from
 * the bell. The bell itself stays the same plain icon: a second dot on it would only repeat the badge.
 */
export function NotificationBell({ color }: { color: string }) {
  const c = useSettingsColors()
  const t = useT()
  const router = useRouter()
  const unread = useUnreadCount()
  const ringColor = useColorScheme() === 'dark' ? themeColors.deepBg : themeColors.lightBg
  const label = unread > 9 ? '9+' : String(unread)

  return (
    <Pressable
      onPress={() => router.push('/notifications')}
      hitSlop={12}
      accessibilityRole='button'
      accessibilityLabel={unread > 0 ? `${t('centre.bell')}, ${t('notifications.centerNew', { count: unread })}` : t('centre.bell')}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
    >
      <MaterialCommunityIcons name='bell-outline' size={26} color={color} />
      {unread > 0 && (
        <View
          style={{
            position: 'absolute',
            top: -4,
            right: -7,
            minWidth: BADGE_SIZE,
            height: BADGE_SIZE,
            paddingHorizontal: label.length > 1 ? 4 : 0,
            borderRadius: BADGE_SIZE / 2,
            borderWidth: RING,
            borderColor: ringColor,
            backgroundColor: c.danger,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* the number is centred by hand: font padding and line height would otherwise push it off centre */}
          <Text
            allowFontScaling={false}
            style={{
              color: '#FFFFFF',
              fontFamily: 'NunitoSans_700Bold',
              fontSize: 10,
              lineHeight: BADGE_SIZE - RING * 2,
              includeFontPadding: false,
              textAlign: 'center',
              textAlignVertical: 'center',
            }}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  )
}
