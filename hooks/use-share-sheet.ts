import { useKindredActions } from '@/hooks/use-kindred-actions'
import { REQUIRE_SIGN_IN_TO_SHARE } from '@/constants/share-config'
import { AFTER_MODAL_CLOSE_MS } from '@/constants/ui'
import type { ShareTarget } from '@/data'
import { useProfile } from '@/hooks/use-profile'
import { useSharePicker } from '@/hooks/use-share-picker'
import { useRouter } from 'expo-router'
import { useEffect } from 'react'

/**
 * What the two share sheets (a dua's and a collection's) have in common: who is picked (reset when the sheet closes),
 * whether the user may send to kindred, and the Sign in button's action.
 */
export function useShareSheet({ visible, onClose, target }: { visible: boolean; onClose: () => void; target: { type: ShareTarget; id: string } }) {
  const router = useRouter()
  const profile = useProfile()
  const picker = useSharePicker(target)
  const { reset } = picker
  const { refreshKindred } = useKindredActions()

  // opening the sheet again starts with nobody picked
  useEffect(() => {
    if (!visible) reset()
    else refreshKindred()
  }, [visible, reset, refreshKindred])

  // the sign-in screen opens once the sheet has finished closing (two native modals cannot overlap on iOS)
  const signIn = () => {
    onClose()
    setTimeout(() => router.push('/profile'), AFTER_MODAL_CLOSE_MS)
  }

  return { picker, signIn, canSendToKindred: !REQUIRE_SIGN_IN_TO_SHARE || profile.isSignedIn }
}
