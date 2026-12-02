import { countdownKey, countdownRoute, getDueCountdown } from '@/lib/special-occasions'
import { setLastCountdown } from '@/redux/reducers/settingsSlice'
import type { RootState } from '@/redux/store'
import * as Notifications from 'expo-notifications'
import { useRouter } from 'expo-router'
import { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'

/**
 * Opens the countdown pop-up ("Ramadan is near, 7 days") when the app opens on a countdown day, whether or not the
 * user turned notifications on. It shows once for each countdown day, and only when the app is opened (not when
 * the day changes while it is open). Mount it once in the root layout when the app is ready. When the app was opened by
 * tapping a notification, that notification decides what to open (see use-notification-routing.ts), so this stays quiet.
 */
export function useOccasionCountdownPrompt(enabled: boolean) {
  const router = useRouter()
  const dispatch = useDispatch()
  const adjustment = useSelector((state: RootState) => state.settings.hijriAdjustment)
  const lastCountdown = useSelector((state: RootState) => state.settings.lastCountdown)
  // undefined while the phone is still telling us whether a notification opened the app
  const response = Notifications.useLastNotificationResponse()
  const checked = useRef(false)

  useEffect(() => {
    if (!enabled || response === undefined || checked.current) return
    checked.current = true
    if (response) return

    const now = new Date()
    const due = getDueCountdown(now, adjustment)
    if (!due) return
    const key = countdownKey(due.occasion, due.days, now)
    if (key === lastCountdown) return
    dispatch(setLastCountdown(key))
    router.push(countdownRoute(due.occasion.id, due.days))
  }, [enabled, response, adjustment, lastCountdown, dispatch, router])
}
