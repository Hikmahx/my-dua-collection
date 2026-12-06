import { useAppLanguage } from '@/hooks/use-localized-data'
import { useT } from '@/hooks/use-t'
import { getRelativeTime } from '@/lib/sync-status'
import { useCallback } from 'react'

/**
 * Writes a sync time for people: `when` is "just now", "5 min ago", "2 days ago" or "on 3 Dec 2026" (for the
 * Last synced line), `date` is always the date ("3 Dec 2026", for the banner).
 */
export function useSyncTimeText() {
  const t = useT()
  const language = useAppLanguage()

  const date = useCallback(
    (iso: string) =>
      new Date(iso).toLocaleDateString(language, { day: 'numeric', month: 'short', year: 'numeric' }),
    [language],
  )

  const when = useCallback(
    (iso: string) => {
      const relative = getRelativeTime(iso, Date.now())
      switch (relative.unit) {
        case 'now':
          return t('sync.justNow')
        case 'minutes':
          return t('sync.minutesAgo', { count: relative.count })
        case 'hours':
          return t('sync.hoursAgo', { count: relative.count })
        case 'days':
          return t('sync.daysAgo', { count: relative.count })
        default:
          return t('sync.onDate', { date: date(iso) })
      }
    },
    [t, date],
  )

  return { when, date }
}
