import type { AppLanguageCode } from '@/constants/languages'
import { data, type SpecialCollection } from '@/data'
import { getContentOverlay, localizeItem, localizeList, perLanguage } from '@/lib/localize'
import type { ContentResource } from '@/locales/content'
import { isBuiltInDuaId, type Dua } from '@/redux/reducers/duasSlice'

/** The data files that have translated content, by the name of their resource (see `ContentResource`). */
const SOURCES = {
  collections: data.collections,
  exploreArticles: data.exploreArticles,
  namesOfAllah: data.namesOfAllah,
  special: data.special,
} satisfies Partial<Record<ContentResource, readonly { id: string }[]>>

type Sources = typeof SOURCES

/** The data files in one app language, plus the collections of the special occasions. */
export type LocalizedData = { [K in keyof Sources]: Sources[K] } & { specialCollections: SpecialCollection[] }

/** The data files in one language. Built once per language, so the same objects come back on every call. */
export const getLocalizedData = perLanguage<LocalizedData>((language) => {
  const content = getContentOverlay(language)
  const localized = Object.fromEntries(
    Object.entries(SOURCES).map(([resource, items]) => [resource, localizeList(items as readonly { id: string }[], content?.[resource as ContentResource])]),
  ) as unknown as { [K in keyof Sources]: Sources[K] }
  return { ...localized, specialCollections: localized.special.flatMap((occasion) => occasion.collection ?? []) }
})

/** The duas with the title and info of the pre-made ones in `language`. The duas of the user are never translated. */
export function localizeDuas(duas: Dua[], language: AppLanguageCode): Dua[] {
  const overlay = getContentOverlay(language)?.duas
  return overlay ? duas.map((dua) => (isBuiltInDuaId(dua.id) ? localizeItem(dua, overlay) : dua)) : duas
}
