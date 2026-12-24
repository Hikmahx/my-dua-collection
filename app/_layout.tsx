import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from '@react-navigation/native'
import { BerkshireSwash_400Regular } from '@expo-google-fonts/berkshire-swash'
import {
  NunitoSans_400Regular,
  NunitoSans_600SemiBold,
  NunitoSans_700Bold,
  NunitoSans_800ExtraBold,
} from '@expo-google-fonts/nunito-sans'
import { useFonts } from 'expo-font'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import 'react-native-reanimated'
import { Provider, useDispatch } from 'react-redux'
import { ToastHost } from '@/components/ui/toast-host'
import { ToastProvider } from '@/components/ui/toast-provider'

import { AppSplash } from '@/components/splash/app-splash'
import { ARABIC_FONT_ASSETS } from '@/constants/arabic-fonts'
import { Colors } from '@/constants/theme'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { useCollectionsPersistence } from '@/hooks/use-collections-persistence'
import { useDuasPersistence } from '@/hooks/use-duas-persistence'
import { useJournalPersistence } from '@/hooks/use-journal-persistence'
import { useKindredPersistence } from '@/hooks/use-kindred-persistence'
import { useNotificationRouting } from '@/hooks/use-notification-routing'
import { useOccasionPopupPrompt } from '@/hooks/use-occasion-popup-prompt'
import { useNotificationsPersistence } from '@/hooks/use-notifications-persistence'
import { useReminderScheduling } from '@/hooks/use-reminder-scheduling'
import { NotificationPermissionProvider } from '@/components/notifications/notification-permission-provider'
import { useAutoSync } from '@/hooks/use-auto-sync'
import { useSettingsPersistence } from '@/hooks/use-settings-persistence'
import { useSyncPersistence } from '@/hooks/use-sync-persistence'
import { useUserPersistence } from '@/hooks/use-user-persistence'
import { useTasbihPersistence } from '@/hooks/use-tasbih-persistence'
import { setUpTextScaling } from '@/lib/font-scale'
import store, { type AppDispatch } from '@/redux/store'
import { cleanUpCollections } from '@/redux/thunks'

// text follows the screen size, and on Android the phone's font size cannot make it too big (see lib/font-scale.ts)
setUpTextScaling()

SplashScreen.preventAutoHideAsync()

// A crash while drawing a screen shows the fallback screen instead of a blank one (see components/ui/error-fallback.tsx)
export { ErrorBoundary } from '@/components/ui/error-fallback'

export const unstable_settings = {
  anchor: '(tabs)',
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      {/* needed for the drag-to-reorder list on the Edit collection screen */}
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ToastProvider>
          <NotificationPermissionProvider>
            <AppShell />
          </NotificationPermissionProvider>
        </ToastProvider>
      </GestureHandlerRootView>
    </Provider>
  )
}

function AppShell() {
  const dispatch = useDispatch<AppDispatch>()
  const colorScheme = useColorScheme()
  const isDark = colorScheme === 'dark'
  const [splashDone, setSplashDone] = useState(false)

  // Load fonts once for the whole app (tab bar labels need them too)
  const [fontsLoaded] = useFonts({
    ...ARABIC_FONT_ASSETS,
    BerkshireSwash_400Regular,
    NunitoSans_400Regular,
    NunitoSans_600SemiBold,
    NunitoSans_700Bold,
    NunitoSans_800ExtraBold,
  })

  // 1) Restore the saved settings (theme, font sizes, ...) before showing anything, and save
  //    every later change. The theme is applied right away, so there is no light/dark flash.
  const settingsReady = useSettingsPersistence()

  // 2) Restore the cached duas (falls back to data/dua.json on first launch),
  //    then save every later change (add, remove, favorite, ...).
  const duasReady = useDuasPersistence()

  // 3) Restore / save the Tasbih counter (count, target, selected dua, sound, vibration)
  const tasbihReady = useTasbihPersistence()

  // 4) Restore / save the collections the user made (their names and duas)
  const collectionsReady = useCollectionsPersistence()

  // 4b) Restore / save the lists of the Dua journal
  const journalReady = useJournalPersistence()

  // 5) Restore / save the kindred (people shared with) and the shares sent and received
  const kindredReady = useKindredPersistence()

  // 6) Restore / save the notification centre and what is scheduled
  const notificationsReady = useNotificationsPersistence()

  // 7) Restore / save the sync choices (automatic, Wi-Fi only) and when the library was last synced
  const syncReady = useSyncPersistence()

  // 7b) Restore who is signed in (or the guest profile), and save every later change
  const userReady = useUserPersistence()

  // Duas and collections are saved separately: once both are loaded, collections forget dua ids that no longer exist
  useEffect(() => {
    if (duasReady && collectionsReady) dispatch(cleanUpCollections())
  }, [duasReady, collectionsReady, dispatch])

  const ready =
    fontsLoaded &&
    settingsReady &&
    duasReady &&
    tasbihReady &&
    collectionsReady &&
    journalReady &&
    kindredReady &&
    notificationsReady &&
    syncReady &&
    userReady

  // 8) Back up the library by itself while signed in (when the app opens, after changes, when the internet returns)
  useAutoSync(ready)

  // 9) Keep the reminders scheduled on the phone right, and open the right screen when one is tapped
  useReminderScheduling(ready)
  useNotificationRouting(ready)

  // 10) On a countdown day (Ramadan, Dhul Hijjah) or the day of an occasion (Eid, Arafah...) show its pop-up when the app opens, with or without notifications
  useOccasionPopupPrompt(ready)

  // The native splash (just a background colour, see app.json) only has to cover font loading.
  // After that, <AppSplash /> takes over until the app is ready, then fades out.
  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync()
  }, [fontsLoaded])

  if (!fontsLoaded) return null

  const base = isDark ? DarkTheme : DefaultTheme
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      background: Colors[isDark ? 'dark' : 'light'].screenBackground,
    },
  }

  return (
    <>
      {ready && (
        <ThemeProvider value={navTheme}>
          <Stack>
            <Stack.Screen name='(tabs)' options={{ headerShown: false }} />
            <Stack.Screen name='collection/[id]' options={{ headerShown: false }} />
            <Stack.Screen name='dua/[id]' options={{ headerShown: false }} />
            <Stack.Screen name='search' options={{ headerShown: false }} />
            <Stack.Screen name='search-collections' options={{ headerShown: false }} />
            <Stack.Screen name='profile' options={{ headerShown: false }} />
            <Stack.Screen name='notification-preferences' options={{ headerShown: false }} />
            <Stack.Screen name='app-info' options={{ headerShown: false }} />
            <Stack.Screen name='help' options={{ headerShown: false }} />
            <Stack.Screen name='notifications' options={{ headerShown: false }} />
            <Stack.Screen name='shared-with-you' options={{ headerShown: false }} />
            <Stack.Screen name='sent-shares' options={{ headerShown: false }} />
            <Stack.Screen name='special-occasions' options={{ headerShown: false }} />
            <Stack.Screen name='kindred' options={{ headerShown: false }} />
            <Stack.Screen name='occasion/[topic]/index' options={{ headerShown: false }} />
            <Stack.Screen name='occasion/[topic]/[article]' options={{ headerShown: false }} />
            <Stack.Screen
              name='occasion-popup'
              options={{
                presentation: 'transparentModal',
                animation: 'fade',
                headerShown: false,
                contentStyle: { backgroundColor: 'transparent' },
              }}
            />
            <Stack.Screen
              name='modal'
              options={{
                presentation: 'transparentModal',
                headerShown: false,
                contentStyle: { backgroundColor: 'transparent' },
              }}
            />
          </Stack>
          <StatusBar style='auto' />
        </ThemeProvider>
      )}
      {!splashDone && <AppSplash ready={ready} onFinish={() => setSplashDone(true)} />}
      {/* toasts of the screens (a Modal or a modal screen has its own ToastHost) */}
      {ready && <ToastHost />}
    </>
  )
}
