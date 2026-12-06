import { useToast } from '@/hooks/use-toast'
import { useT } from '@/hooks/use-t'
import { nowIso } from '@/lib/sync-meta'
import { bannerDismissed, setAutoSync, setWifiOnly } from '@/redux/reducers/syncSlice'
import { runSync } from '@/redux/sync-thunk'
import type { AppDispatch } from '@/redux/store'
import { useMemo } from 'react'
import { useDispatch } from 'react-redux'

/**
 * What the sync controls do (the Settings rows and the Home banner), in one place. "Sync now" says how it went in a toast;
 * automatic syncs are silent (see hooks/use-auto-sync.ts).
 */
export function useSyncActions() {
  const dispatch = useDispatch<AppDispatch>()
  const toast = useToast()
  const t = useT()

  return useMemo(
    () => ({
      syncNow: async () => {
        const result = await dispatch(runSync({ manual: true }))
        if (result === 'synced') toast.success(t('sync.toastDone'))
        else if (result === 'offline') toast.info(t('sync.toastOffline'))
        else if (result === 'failed') toast.error(t('sync.toastFailed'))
      },
      setAuto: (value: boolean) => dispatch(setAutoSync(value)),
      setWifiOnly: (value: boolean) => dispatch(setWifiOnly(value)),
      dismissBanner: () => dispatch(bannerDismissed({ at: nowIso() })),
    }),
    [dispatch, toast, t],
  )
}
