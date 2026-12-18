import { useAppLanguage, useLocalizedData } from '@/hooks/use-localized-data'
import { useToday } from '@/hooks/use-today'
import { adjustedHijri, type HijriAdjustment } from '@/lib/islamic-season'
import { getUpcomingOccasions, type UpcomingOccasion } from '@/lib/special-occasions'
import type { HijriDate } from '@/lib/hijri'
import type { RootState } from '@/redux/store'
import { useMemo } from 'react'
import { useSelector } from 'react-redux'

export type OccasionCalendarEntry = UpcomingOccasion & {
  /** The Hijri date its first day falls on. */
  hijriStart: HijriDate
}

/**
 * The special occasions of the next 12 months with their dates (see `getUpcomingOccasions`): the occasions are in the
 * app language, the dates follow the "Hijri date adjustment" of Settings, and the list is worked out again when the day changes.
 */
export function useOccasionCalendar(): OccasionCalendarEntry[] {
  const adjustment = useSelector((state: RootState) => state.settings.hijriAdjustment) as HijriAdjustment
  const today = useToday()
  const language = useAppLanguage()
  const { special } = useLocalizedData()

  return useMemo(
    () =>
      getUpcomingOccasions(new Date(), adjustment, special).map((entry) => ({
        ...entry,
        hijriStart: adjustedHijri(entry.startsOn, adjustment),
      })),
    // `today` is only here so this is worked out again when the day changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [adjustment, today, language, special],
  )
}
