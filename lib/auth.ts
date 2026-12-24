import type { AuthProvider, User } from '@/data/types'
import { apiRequest } from '@/lib/api'
import { requireSupabase, supabase } from '@/lib/supabase'
import * as AppleAuthentication from 'expo-apple-authentication'
import * as Crypto from 'expo-crypto'
import * as Linking from 'expo-linking'
import * as WebBrowser from 'expo-web-browser'

/** The person closed the sign-in window. Not an error to show. */
export class SignInCancelled extends Error {}

/** Extra details that only Apple sends, and only to the app. */
interface SessionDetails {
  fullName?: { givenName?: string; familyName?: string }
  appleAuthorizationCode?: string
}

/** Google and Facebook: Supabase's sign-in page in an in-app browser. */
async function signInWithBrowser(provider: 'google' | 'facebook'): Promise<SessionDetails> {
  const { auth } = requireSupabase()
  const redirectTo = Linking.createURL('auth-callback')
  const { data, error } = await auth.signInWithOAuth({ provider, options: { redirectTo, skipBrowserRedirect: true } })
  if (error) throw error

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo)
  if (result.type !== 'success') throw new SignInCancelled()

  const code = Linking.parse(result.url).queryParams?.code
  if (typeof code !== 'string') throw new Error('Sign-in returned no code')
  const exchanged = await auth.exchangeCodeForSession(code)
  if (exchanged.error) throw exchanged.error

  console.log('SUPABASE USER', JSON.stringify(exchanged.data.session.user, null, 2))
  return {}
}

/** Apple: the native iOS sheet. */
async function signInWithApple(): Promise<SessionDetails> {
  const { auth } = requireSupabase()
  const nonce = Crypto.randomUUID()
  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
    nonce: await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, nonce),
  }).catch((error) => {
    throw error?.code === 'ERR_REQUEST_CANCELED' ? new SignInCancelled() : error
  })
  if (!credential.identityToken) throw new Error('Apple sent no identity token')

  const { error } = await auth.signInWithIdToken({ provider: 'apple', token: credential.identityToken, nonce })
  if (error) throw error

  return {
    fullName: {
      givenName: credential.fullName?.givenName ?? undefined,
      familyName: credential.fullName?.familyName ?? undefined,
    },
    appleAuthorizationCode: credential.authorizationCode ?? undefined,
  }
}

/** Signs in and returns the profile, which the API creates the first time. */
export async function signInWithProvider(provider: AuthProvider): Promise<User> {
  const details = provider === 'apple' ? await signInWithApple() : await signInWithBrowser(provider)
  try {
    const { user } = await apiRequest<{ user: User }>('POST', '/auth/session', details)
    console.log('API USER', JSON.stringify(user, null, 2))
    
    return user
  } catch (error) {
    await signOut() // no profile, so do not stay half signed in
    throw error
  }
}

/** Ends the session on this device. */
export async function signOut() {
  await supabase?.auth.signOut({ scope: 'local' })
}

/** Deletes the account and everything the server keeps for it. */
export async function deleteAccount(userId: string) {
  await apiRequest('DELETE', `/users/${userId}`)
  await signOut()
}

export interface AccountChanges {
  firstName: string
  lastName?: string
  email?: string
  avatar: User['avatar']
}

export const updateAccount = (userId: string, { lastName, email, ...changes }: AccountChanges) =>
  apiRequest<User>('PATCH', `/users/${userId}`, {
    ...changes,
    lastName: lastName ?? '', // empty removes it
    ...(email && { email }),
  })

export const resetAccountCode = (userId: string) =>
  apiRequest<{ userCode: string }>('POST', `/users/${userId}/user-code/reset`)

/** Calls back when there is no session any more. Returns the function that stops watching. */
export function watchSignOut(onSignedOut: () => void) {
  if (!supabase) {
    onSignedOut()
    return () => {}
  }
  const { data } = supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') onSignedOut()
  })
  // a failed refresh (offline) has an error, and must not sign anyone out
  supabase.auth.getSession().then(({ data: { session }, error }) => {
    if (!session && !error) onSignedOut()
  })
  return () => data.subscription.unsubscribe()
}
