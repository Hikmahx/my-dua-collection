import { data, type Share } from '@/data'
import { useJournal } from '@/hooks/use-journal'
import { useSenderId } from '@/hooks/use-kindred'
import { REQUIRE_SIGN_IN_TO_SHARE } from '@/constants/share-config'
import { useProfile } from '@/hooks/use-profile'
import { findUser, getInbox, getSentShares, resolveSharedItem } from '@/lib/shares'
import type { RootState } from '@/redux/store'
import { useMemo } from 'react'
import { useSelector } from 'react-redux'

/**
 * The shares of the signed-in user (or the sample user, see `useSenderId`): the ones waiting for an answer,
 * the ones they sent, and a way to read the dua or collection a share points to and the person behind it.
 */
export function useShareInbox() {
  const userId = useSenderId()
  const shares = useSelector((state: RootState) => state.kindred.shares)
  const people = useSelector((state: RootState) => state.kindred.people)
  const duas = useSelector((state: RootState) => state.duas.items)
  const userCollections = useSelector((state: RootState) => state.collections.items)
  const { lists: journalLists } = useJournal()

  return useMemo(
    () => ({
      userId,
      inbox: getInbox(shares, userId),
      sent: getSentShares(shares, userId),
      resolve: (share: Share) => resolveSharedItem(share, duas, userCollections, journalLists),
      userOf: (id: string) => findUser([...people, ...data.users], id),
    }),
    [shares, people, duas, userCollections, journalLists, userId],
  )
}

/** True when sharing needs a signed-in user and this one is not signed in (see REQUIRE_SIGN_IN_TO_SHARE): the share screens and notifications stay empty. */
export function useSharingBlocked(): boolean {
  const profile = useProfile()
  return REQUIRE_SIGN_IN_TO_SHARE && !profile.isSignedIn
}

/** How many shares are waiting for an answer: the badge on the inbox button. */
export function usePendingShareCount(): number {
  const userId = useSenderId()
  return useSelector(
    (state: RootState) =>
      state.kindred.shares.filter((share) => share.recipientId === userId && share.status === 'pending').length,
  )
}
