import { deleteAccount, resetAccountCode, SignInCancelled, signInWithProvider, signOut, updateAccount } from '@/lib/auth'
import type { AuthProvider } from '@/data/types'
import {
  accountUpdated,
  setUserCode,
  signedIn,
  signedOut,
  updateProfile,
  type ProfileChanges,
} from '@/redux/reducers/userSlice'
import { accountDeleted, syncedDataCleared } from '@/redux/reducers/syncSlice'
import type { RootState } from '@/redux/store'
import { useMemo } from 'react'
import { useDispatch, useStore } from 'react-redux'

/**
 * Everything the profile screens do to the user, in one place. A signed-in user's changes go to the server first,
 * and throw when that fails. A guest's changes stay on this device.
 */
export function useUserActions() {
  const dispatch = useDispatch()
  const store = useStore<RootState>()

  return useMemo(() => {
    const currentUser = () => store.getState().user.currentUser

    return {
      saveProfile: async (changes: Omit<ProfileChanges, 'updatedAt'>) => {
        const user = currentUser()
        if (user) dispatch(accountUpdated(await updateAccount(user.id, changes)))
        else dispatch(updateProfile({ ...changes, updatedAt: new Date().toISOString() }))
      },

      /**
       * `confirmReplace` is asked when the duas on this device belong to another account (its session expired), so
       * they are never uploaded into this one. Saying no cancels the sign-in.
       */
      signIn: async (provider: AuthProvider, confirmReplace: () => Promise<boolean>) => {
        const user = await signInWithProvider(provider)
        const { ownerId } = store.getState().sync
        if (ownerId && ownerId !== user.id) {
          if (!(await confirmReplace())) {
            await signOut()
            throw new SignInCancelled()
          }
          dispatch(syncedDataCleared())
        }
        dispatch(signedIn(user))
      },

      /** Only this clears the synced data: an expired session keeps it, so nothing unsent is lost unasked. */
      signOut: async () => {
        await signOut()
        dispatch(syncedDataCleared())
        dispatch(signedOut())
      },

      /** Throws when the deletion failed, and then nothing changes. */
      deleteAccount: async () => {
        const user = currentUser()
        if (!user) return
        await deleteAccount(user.id)
        dispatch(accountDeleted())
        dispatch(signedOut())
      },

      resetUserCode: async () => {
        const user = currentUser()
        if (!user) return
        const { userCode } = await resetAccountCode(user.id)
        dispatch(setUserCode({ code: userCode, updatedAt: new Date().toISOString() }))
      },
    }
  }, [dispatch, store])
}
