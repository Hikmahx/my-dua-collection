import { getDuePopup, popupKey, popupRoute } from '@/lib/special-occasions'
import { setLastPopup } from '@/redux/reducers/settingsSlice'
import type { RootState } from '@/redux/store'
import { useLastNotificationResponse } from '@/lib/reminders/scheduler'
import { useRouter } from 'expo-router'
import { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'

/**
 * Opens the occasion pop-up when the app opens on a countdown day ("Ramadan is near, 7 days") or on the day of an
 * occasion ("Eid Mubarak"), whether or not the user turned notifications on. It shows once for each such day, and only
 * when the app is opened (not when the day changes while it is open). Mount it once in the root layout when the app is
 * ready. When the app was opened by tapping a notification, that notification decides what to open (see
 * use-notification-routing.ts), so this stays quiet.
 */
export function useOccasionPopupPrompt(enabled: boolean) {
  const router = useRouter()
  const dispatch = useDispatch()
  const adjustment = useSelector((state: RootState) => state.settings.hijriAdjustment)
  const lastPopup = useSelector((state: RootState) => state.settings.lastPopup)
  // undefined while the phone is still telling us whether a notification opened the app
  const response = useLastNotificationResponse()
  const checked = useRef(false)

  useEffect(() => {
    if (!enabled || response === undefined || checked.current) return
    checked.current = true
    if (response) return

    const now = new Date()
    const due = getDuePopup(now, adjustment)
    if (!due) return
    const key = popupKey(due.occasion, due.days, now)
    if (key === lastPopup) return
    dispatch(setLastPopup(key))
    router.push(popupRoute(due.occasion.id, due.days))
  }, [enabled, response, adjustment, lastPopup, dispatch, router])
}
