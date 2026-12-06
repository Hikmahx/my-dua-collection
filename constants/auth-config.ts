import type { AuthProvider } from '@/data/types'

export interface AuthProviderInfo {
  id: AuthProvider
  label: string
  /** A MaterialCommunityIcons name. */
  icon: 'google' | 'facebook' | 'apple'
  /** Only offered on iOS. The account still shows correctly wherever it is signed in. */
  iosOnly?: boolean
}

/** Every account a user can have, in the order they are offered. Use `isOfferedOn` to know which buttons to show. */
export const AUTH_PROVIDERS: AuthProviderInfo[] = [
  { id: 'google', label: 'Google', icon: 'google' },
  { id: 'facebook', label: 'Facebook', icon: 'facebook' },
  { id: 'apple', label: 'Apple', icon: 'apple', iosOnly: true },
]

/** The providers whose sign-in button belongs on this platform (Apple only on iOS). */
export const getSignInProviders = (os: string) => AUTH_PROVIDERS.filter((provider) => !provider.iosOnly || os === 'ios')

export const getAuthProvider = (id: AuthProvider) => AUTH_PROVIDERS.find((provider) => provider.id === id)!

export const NAME_MAX_LENGTH = 40
