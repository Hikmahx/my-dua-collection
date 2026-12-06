import { useSyncStatus } from '@/hooks/use-sync-status'
import { subscribeToConnection } from '@/lib/network'
import type { AppDispatch } from '@/redux/store'
import { runSync } from '@/redux/sync-thunk'
import { useCallback, useEffect, useRef } from 'react'
import { AppState } from 'react-native'
import { useDispatch } from 'react-redux'

/** After the app opens (or the user signs in, or turns automatic sync on), wait a moment so the launch is not slowed. */
const OPEN_DELAY_MS = 3000
/** After a change, wait for the user to stop (several edits in a row become one sync). */
const CHANGE_DELAY_MS = 15000
/** After a failed or offline attempt, the change and foreground triggers stay quiet this long. */
const RETRY_AFTER_MS = 5 * 60 * 1000
/** Coming back to the app syncs again only if the last attempt was at least this long ago. */
const FOREGROUND_GAP_MS = 5 * 60 * 1000

/**
 * Syncs by itself while the user is signed in and automatic sync is on (Settings > Backup & sync):
 *  1. a few seconds after the app opens, the user signs in, or the switch is turned on;
 *  2. when the app comes back to the front (at most every 5 minutes);
 *  3. a short while after the last change;
 *  4. when the internet comes back.
 * "Wi-Fi only" and being offline are handled in `runSync`, which this only calls. Never shows anything: a failure
 * waits quietly for the next trigger, and the Home banner speaks up if changes stay unsynced for days.
 */
export function useAutoSync(ready: boolean) {
  const dispatch = useDispatch<AppDispatch>()
  const { signedIn, auto, unsynced, lastSyncedAt } = useSyncStatus()
  const active = ready && signedIn && auto
  const retryAfter = useRef(0)
  const lastAttempt = useRef(0)

  const run = useCallback(
    async (respectRetryDelay: boolean) => {
      if (respectRetryDelay && Date.now() < retryAfter.current) return
      lastAttempt.current = Date.now()
      const result = await dispatch(runSync({ manual: false }))
      if (result === 'failed' || result === 'offline') retryAfter.current = Date.now() + RETRY_AFTER_MS
    },
    [dispatch],
  )

  // 1) the app opened, the user signed in, or automatic sync was turned on
  useEffect(() => {
    if (!active) return
    const timer = setTimeout(() => void run(false), OPEN_DELAY_MS)
    return () => clearTimeout(timer)
  }, [active, run])

  // 2) back to the app
  useEffect(() => {
    if (!active) return
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && Date.now() - lastAttempt.current >= FOREGROUND_GAP_MS) void run(true)
    })
    return () => subscription.remove()
  }, [active, run])

  // 3) changes are waiting: sync once the user has stopped changing things. A sync that ends with more waiting
  //    (the user changed something while it ran) changes `lastSyncedAt`, so this starts again.
  useEffect(() => {
    if (!active || unsynced.count === 0) return
    const timer = setTimeout(() => void run(true), CHANGE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [active, unsynced.count, unsynced.newestAt, lastSyncedAt, run])

  // 4) the internet came back (the retry delay does not apply: the reason for it is gone)
  useEffect(() => {
    if (!active) return
    return subscribeToConnection((connection) => {
      if (connection.online) void run(false)
    })
  }, [active, run])
}
