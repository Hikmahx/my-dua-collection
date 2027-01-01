import { type KindredGroup, type Share } from '@/data'
import { useSenderId } from '@/hooks/use-kindred'
import { useProfile } from '@/hooks/use-profile'
import { SENT_SHARES_PER_STATUS } from '@/constants/share-config'
import { ApiError } from '@/lib/api'
import { deleteBlock, putBlock } from '@/lib/block-api'
import { fetchShares, postAcceptedCopy, postAnswer, type AnswerResult, type ReceivedItems } from '@/lib/share-api'
import type { CodeLookup, SendResult, ShareRequest } from '@/lib/kindred'
import { deleteKindred, fetchKindred, fetchUserByCode, postShares, putKindred } from '@/lib/kindred-api'
import { respondToShare as applyResponse } from '@/lib/share-rules'
import { parseUserCodeInput } from '@/lib/user-code'
import { kindredAdded, kindredLoaded, kindredRemoved, kindredSaved, senderBlocked, shareAccepting, shareRemoved, shareUpdated, sharesLoaded } from '@/redux/reducers/kindredSlice'
import { isBuiltInDuaId } from '@/redux/reducers/duasSlice'
import type { AppDispatch, RootState } from '@/redux/store'
import { runSync } from '@/redux/sync-thunk'
import { useMemo } from 'react'
import { useDispatch, useStore } from 'react-redux'

/**
 * Everything the share sheet does to kindred and shares, in one place (like useUserActions). Today
 * each one changes the state on this device; with a backend, each becomes a request here and the
 * screens stay the same.
 */
// shares being answered right now, so a second tap does nothing
const answering = new Set<string>()

export function useKindredActions() {
  const dispatch = useDispatch<AppDispatch>()
  const store = useStore<RootState>()
  const senderId = useSenderId()
  const { isSignedIn, userCode } = useProfile()

  return useMemo(() => {
    // a late answer must not bring back data after sign out
    const stillSignedIn = () => store.getState().user.currentUser?.id === senderId

    /** Syncs the library, waiting up to 30 seconds for a sync that is already running. */
    const syncNow = async () => {
      let synced = await dispatch(runSync({ manual: true }))
      for (let tries = 0; synced === 'busy' && tries < 60; tries++) {
        await new Promise((resolve) => setTimeout(resolve, 500))
        synced = await dispatch(runSync({ manual: true }))
      }
      return synced === 'synced'
    }

    /** Saves on the server, then on this device. Guests only have the device. False when it did not work. */
    const saveKindred = async (kindredId: string, groups: KindredGroup[]) => {
      if (!isSignedIn) {
        dispatch(kindredAdded({ userId: senderId, kindredId, groups, createdAt: new Date().toISOString() }))
        return true
      }
      try {
        const entry = await putKindred(kindredId, groups)
        if (stillSignedIn()) dispatch(kindredSaved({ userId: senderId, entry }))
        return true
      } catch {
        return false
      }
    }

    const refreshShares = async () => {
      if (!isSignedIn) return true
      try {
        const loaded = await fetchShares(senderId, SENT_SHARES_PER_STATUS)
        if (stillSignedIn()) dispatch(sharesLoaded({ userId: senderId, ...loaded }))
        return true
      } catch {
        return false
      }
    }

    /** Sends an answer and updates this device. Null when this share is already being answered. */
    const answer = async (share: Share, status: 'accepted' | 'declined', send: () => Promise<AnswerResult>) => {
      if (answering.has(share.id)) return null
      answering.add(share.id)
      const result = await send()
      answering.delete(share.id)
      if (!stillSignedIn()) return null
      if (result === 'done') dispatch(shareUpdated(applyResponse(share, status, new Date().toISOString())))
      else if (result === 'rejected') dispatch(shareRemoved(share.id))
      // the reply may have been lost after the server saved the answer
      else refreshShares()
      return result
    }

    return {
      /** Gets the inbox and sent shares from the server. False when it did not work (the saved copy stays). */
      refreshShares,

      declineShare: (share: Share) => answer(share, 'declined', () => postAnswer(share.id, 'decline')),
      /** Journal lists only: the app saves the list itself afterwards. */
      acceptJournalShare: (share: Share) => {
        // marked first, so the share stays if the reply is lost or the app closes
        dispatch(shareAccepting(share.id))
        return answer(share, 'accepted', () => postAnswer(share.id, 'accept'))
      },
      /** Duas and collections: the server saves the copies as it accepts. */
      /** `build` runs after a sync, so a collection it adds to is the latest one. */
      acceptShare: (share: Share, build: () => ReceivedItems | null) =>
        answer(share, 'accepted', async () => {
          const items = (await syncNow()) ? build() : null
          return items ? postAcceptedCopy(share.id, items) : 'failed'
        }),

      /** False when it did not work. */
      blockSender: async (blockedId: string) => {
        try {
          await putBlock(blockedId)
          if (stillSignedIn()) dispatch(senderBlocked({ userId: senderId, senderId: blockedId }))
          return true
        } catch {
          return false
        }
      },

      /** False when it did not work. */
      unblockUser: async (blockedId: string) => {
        try {
          await deleteBlock(blockedId)
          return true
        } catch {
          return false
        }
      },

      /** Gets the saved kindred from the server. False when it did not work (the saved copy stays). */
      refreshKindred: async () => {
        if (!isSignedIn) return true
        try {
          const entries = await fetchKindred()
          if (stillSignedIn()) dispatch(kindredLoaded({ userId: senderId, entries }))
          return true
        } catch {
          return false
        }
      },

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
      addKindred: (kindredId: string, groups: KindredGroup[] = []) => saveKindred(kindredId, groups),

      /** Manage kindred: changes the groups of someone who is already kindred. */
      updateKindredGroups: (kindredId: string, groups: KindredGroup[]) => saveKindred(kindredId, groups),

      /** Manage kindred: takes someone out of the kindred. */
      removeKindred: async (kindredId: string) => {
        try {
          if (isSignedIn) await deleteKindred(kindredId)
          dispatch(kindredRemoved({ userId: senderId, kindredId }))
          return true
        } catch {
          return false
        }
      },

      /** Sends a dua, collection or journal list: one pending share per person. */
      sendShares: async (target: ShareRequest, recipientIds: string[]): Promise<SendResult> => {
        if (target.type !== 'journal') {
          const builtIn =
            target.type === 'dua' ? isBuiltInDuaId(target.id) : !store.getState().collections.items.some((item) => item.id === target.id)
          if (builtIn) return { status: 'builtIn' }
          // the server copies its own version, so it needs the latest one first
          if (!(await syncNow())) return { status: 'failed' }
        }
        try {
          const skipped = await postShares(target, recipientIds)
          const alreadyPending = skipped.filter((item) => item.reason === 'already_pending').map((item) => item.recipientId)
          const notSent = skipped.filter((item) => item.reason !== 'already_pending').map((item) => item.recipientId)
          const sent = recipientIds.filter((id) => !skipped.some((item) => item.recipientId === id))
          return { status: 'sent', sent, alreadyPending, notSent }
        } catch (error) {
          return { status: error instanceof ApiError && error.status === 429 ? 'rateLimited' : 'failed' }
        }
      },
    }
  }, [dispatch, store, senderId, isSignedIn, userCode])
}
