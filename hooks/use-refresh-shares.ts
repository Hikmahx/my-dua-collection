import { useKindredActions } from '@/hooks/use-kindred-actions'
import { useT } from '@/hooks/use-t'
import { useToast } from '@/hooks/use-toast'
import { useFocusEffect } from 'expo-router'
import { useCallback } from 'react'

/** Fetches the shares each time the screen is opened. */
export function useRefreshShares() {
  const { refreshShares } = useKindredActions()
  const toast = useToast()
  const t = useT()

  useFocusEffect(
    useCallback(() => {
      refreshShares().then((ok) => {
        if (!ok) toast.error(t('inbox.loadFailed'))
      })
      // eslint-disable-next-line react-hooks/exhaustive-deps -- once each time the screen is opened
    }, [refreshShares]),
  )
}
