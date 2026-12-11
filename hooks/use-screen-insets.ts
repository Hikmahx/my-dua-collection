import { ANDROID_TOP_EXTRA } from '@/constants/ui'
import { Platform, StatusBar } from 'react-native'
import { useSafeAreaInsets, type EdgeInsets } from 'react-native-safe-area-context'

/**
 * The safe-area insets every screen uses (instead of `useSafeAreaInsets`). Only the top differs, and only on Android:
 * never less than the status bar's height, plus a small gap, so titles do not sit right under it. The bottom is
 * always the phone's real inset (a bar or sheet then sits exactly above the system buttons).
 */
export function useScreenInsets(): EdgeInsets {
  const insets = useSafeAreaInsets()
  if (Platform.OS !== 'android') return insets
  return { ...insets, top: Math.max(insets.top, StatusBar.currentHeight ?? 0) + ANDROID_TOP_EXTRA }
}
