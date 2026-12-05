import { getExploreTopics } from '@/constants/explore-topics'
import { useAppLanguage, useLocalizedData } from '@/hooks/use-localized-data'
import { useT } from '@/hooks/use-t'
import { useToday } from '@/hooks/use-today'
import { arrangeExploreTopics, getActiveOccasions, getOccasionIconKey, getPinnedCollections } from '@/lib/special-occasions'
import type { RootState } from '@/redux/store'
import { useMemo } from 'react'
import { useSelector } from 'react-redux'

/**
 * The special occasions that are on today (Ramadan, Dhul Hijjah, Ashura...), and what they change on screen: the
 * Explore topics with the occasions' blocks in the middle (two at most), the collection to pin first on Home and the
 * banner icon. It follows
 * the "Hijri date adjustment" of Settings and updates by itself at midnight. On an ordinary day nothing changes.
 */
export function useSpecialOccasions() {
  const adjustment = useSelector((state: RootState) => state.settings.hijriAdjustment)
  const today = useToday()
  const language = useAppLanguage()
  const { special } = useLocalizedData()
  const t = useT()

  return useMemo(() => {
    // the occasions are the ones of the app language, so their names and texts come translated
    const active = getActiveOccasions(new Date(), adjustment, special)
    return {
      active,
      exploreTopics: arrangeExploreTopics(getExploreTopics(language), active, t),
      // one collection at most (an occasion without one, like Ashura, has only its Explore block)
      collections: getPinnedCollections(active, new Date(), adjustment),
      // the icon that takes the mosque's place on the featured dua banner
      bannerIconKey: active[0] && getOccasionIconKey(active[0]),
    }
    // `today` is only here so this is worked out again when the day changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adjustment, today, language, special, t])
}
