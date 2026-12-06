import { data, type AuthProvider, type User } from '@/data'

/**
 * Signs in with Google, Facebook or Apple and returns the user.
 *
 * PLACEHOLDER until real login exists: it returns the sample user of that provider from
 * data/user.json, so both the signed-in and signed-out screens can be tried. The real version
 * runs the provider's sign-in, sends the result to the backend (which creates the user and their
 * user code on the first sign-in) and returns that user. For Apple, use expo-apple-authentication (its own
 * button is the safest for App Review) and send the identity token to the backend: Apple gives the name and
 * email on the first sign-in only, so the backend must save them then. Nothing outside this file needs to change.
 */
export async function signInWithProvider(provider: AuthProvider): Promise<User> {
  const user = data.users.find((candidate) => candidate.authProvider === provider)
  if (!user) throw new Error(`No sample user for ${provider}`)
  return user
}

/**
 * Deletes the signed-in user's account and what the backend keeps for it (the user, the user code, the kindred links and
 * the shares). Throws when it could not be done, so the profile screen can say so and keep the user signed in.
 *
 * PLACEHOLDER until the backend exists: it does nothing, so the screens and the flow around it can be tried. The real
 * version sends the delete request (and revokes the Google, Facebook or Apple sign-in; Apple requires its token to be revoked) and resolves when the backend has
 * deleted everything. Nothing outside this file needs to change.
 */
export async function deleteAccount(): Promise<void> {}
