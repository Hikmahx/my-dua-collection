import { type KindredGroup, type Share, type ShareTarget } from '@/data'
import { useSenderId } from '@/hooks/use-kindred'
import { useProfile } from '@/hooks/use-profile'
import { buildShares, type CodeLookup, type SentShares } from '@/lib/kindred'
import { fetchUserByCode } from '@/lib/kindred-api'
import { respondToShare as applyResponse } from '@/lib/share-rules'
import { parseUserCodeInput } from '@/lib/user-code'
import { kindredAdded, kindredGroupsUpdated, kindredRemoved, shareUpdated, sharesSent } from '@/redux/reducers/kindredSlice'
import type { RootState } from '@/redux/store'
import { useMemo } from 'react'
import { useDispatch, useStore } from 'react-redux'

/**
 * Everything the share sheet does to kindred and shares, in one place (like useUserActions). Today
 * each one changes the state on this device; with a backend, each becomes a request here and the
 * screens stay the same.
 */
export function useKindredActions() {
  const dispatch = useDispatch()
  const store = useStore<RootState>()
  const senderId = useSenderId()
  const { isSignedIn, userCode } = useProfile()

  return useMemo(
    () => ({
      /** Looks a user up by the code the other person told them. */
      lookUpUserByCode: async (input: string): Promise<CodeLookup> => {
        const code = parseUserCodeInput(input)
        if (!code) return { status: 'invalid' }
        if (!isSignedIn) return { status: 'signedOut' }
        // the API answers 'not found' for your own code, so say so here
        if (code === userCode) return { status: 'self' }
        return fetchUserByCode(code)
      },

      /** "Save as kindred?" answered yes. */
      addKindred: (kindredId: string, groups: KindredGroup[] = []) =>
        dispatch(kindredAdded({ userId: senderId, kindredId, groups, createdAt: new Date().toISOString() })),

      /** Manage kindred: changes the groups of someone who is already kindred. */
      updateKindredGroups: (kindredId: string, groups: KindredGroup[]) =>
        dispatch(kindredGroupsUpdated({ userId: senderId, kindredId, groups })),

      /** Manage kindred: takes someone out of the kindred. */
      removeKindred: (kindredId: string) => dispatch(kindredRemoved({ userId: senderId, kindredId })),

      /** The recipient answers a share (Shared with you). Once the answer is saved the share is not pending any more. */
      respondToShare: (share: Share, status: 'accepted' | 'declined') =>
        dispatch(shareUpdated(applyResponse(share, status, new Date().toISOString()))),

      /** Sends the dua or collection: one pending share per person. */
      sendShares: (target: { type: ShareTarget; id: string }, recipientIds: string[]): SentShares => {
        const result = buildShares(target, senderId, recipientIds, store.getState().kindred.shares, new Date().toISOString())
        if (result.created.length > 0) dispatch(sharesSent(result.created))
        return result
      },
    }),
    [dispatch, store, senderId, isSignedIn, userCode],
  )
}
