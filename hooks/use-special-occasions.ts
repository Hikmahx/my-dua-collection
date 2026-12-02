import { EXPLORE_TOPICS } from '@/constants/explore-topics'
import { useToday } from '@/hooks/use-today'
import { arrangeExploreTopics, getActiveOccasions } from '@/lib/special-occasions'
import type { RootState } from '@/redux/store'
import { useMemo } from 'react'
import { useSelector } from 'react-redux'

/**
 * The special occasions that are on today (Ramadan, Dhul Hijjah, Ashura...), and what they change on screen: the
 * Explore topics with the occasion's block in the middle, and the occasion's collections to pin first on Home. It follows
 * the "Hijri date adjustment" of Settings and updates by itself at midnight. On an ordinary day nothing changes.
 */
export function useSpecialOccasions() {
  const adjustment = useSelector((state: RootState) => state.settings.hijriAdjustment)
  const today = useToday()

  return useMemo(() => {
    const active = getActiveOccasions(new Date(), adjustment)
    return {
      active,
      exploreTopics: arrangeExploreTopics(EXPLORE_TOPICS, active[0]),
      collections: active.map((occasion) => occasion.collection),
    }
    // `today` is only here so this is worked out again when the day changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adjustment, today])
}
