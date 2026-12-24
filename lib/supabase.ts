import 'react-native-url-polyfill/auto'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'
import { AppState, Platform } from 'react-native'

const url = process.env.EXPO_PUBLIC_SUPABASE_URL
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
// the static web build renders without a window, where nothing can be stored
const canStore = Platform.OS !== 'web' || typeof window !== 'undefined'

/** Null until the two Supabase values are in `.env`. The app then works for guests only. */
export const supabase =
  url && key
    ? createClient(url, key, {
        auth: {
          ...(canStore && { storage: AsyncStorage }),
          persistSession: canStore,
          autoRefreshToken: canStore,
          detectSessionInUrl: false,
          flowType: 'pkce',
        },
      })
    : null

// refresh tokens only while the app is on screen
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh()
    else supabase.auth.stopAutoRefresh()
  })
}

export function requireSupabase() {
  if (!supabase) throw new Error('Supabase is not set up: see .env.example')
  return supabase
}
