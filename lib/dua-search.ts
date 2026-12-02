import type { UserCollection } from '@/constants/collections'
import { getCollectionIdsOfDua } from '@/lib/collection-utils'
import { compareSources, getDuaSource, sourceKey, type SourceFilter } from '@/lib/dua-utils'
import { normalizeForSearch } from '@/lib/search'
import { isBuiltInDuaId, type Dua, type DuaOrigin } from '@/redux/reducers/duasSlice'

/** The things the search screen can filter by. Each one is a dropdown of options. */
export type FacetKey = 'collection' | 'tag' | 'source' | 'origin'

/** The option ids ticked in each filter. A filter with nothing ticked doesn't restrict anything. */
export type FacetSelection = Record<FacetKey, string[]>

export interface FacetOption {
  id: string
  label: string
  /** How many duas have this value. */
  count: number
  /** Heading the option is listed under (Source: Surah / Hadith). */
  group?: string
}

/** Texts the pure functions need from the translations and the collections. */
export interface FacetLabels {
  collection: (id: string) => string
  origin: (origin: DuaOrigin) => string
  surah: string
  hadith: string
}

interface FacetValue {
  id: string
  /** Text to show when it needs no translation (a tag, a surah, a hadith). Otherwise `FacetDefinition.label` decides. */
  label: string
  group?: 'surah' | 'hadith'
}

/** Everything that is specific to one filter. To add a filter: add its key to `FacetKey`, one entry here and a `search.facet.<key>` text. */
interface FacetDefinition {
  /** What a dua has for this filter. A dua matches when one of these ids is ticked. */
  values: (dua: Dua, userCollections: UserCollection[]) => FacetValue[]
  /** The text of an option. */
  label: (value: FacetValue, labels: FacetLabels) => string
  /** The order of the options. */
  compare: (labels: FacetLabels) => (a: FacetOption, b: FacetOption) => number
}

const ORIGIN_ORDER: DuaOrigin[] = ['builtin', 'manual', 'ai', 'image', 'shared']

/** A dua that ships with the app is built-in whatever its `origin` says (dua "4" ships as 'manual'). */
export const getDuaOrigin = (dua: Dua): DuaOrigin => (isBuiltInDuaId(dua.id) ? 'builtin' : dua.origin)

const byLabel = (a: FacetOption, b: FacetOption) => a.label.localeCompare(b.label)
const ownLabel = (value: FacetValue) => value.label

const FACETS: Record<FacetKey, FacetDefinition> = {
  collection: {
    values: (dua, userCollections) => getCollectionIdsOfDua(dua, userCollections).map((id) => ({ id, label: id })),
    label: (value, labels) => labels.collection(value.id),
    compare: () => byLabel,
  },
  tag: {
    values: (dua) => (Array.isArray(dua.tags) ? dua.tags : []).map((tag) => ({ id: normalizeForSearch(tag), label: tag })),
    label: ownLabel,
    compare: () => (a, b) => b.count - a.count || byLabel(a, b),
  },
  source: {
    values: (dua) => {
      const source = getDuaSource(dua)
      return source ? [{ id: sourceKey(source), label: source.name, group: source.kind }] : []
    },
    label: ownLabel,
    // Surahs in Quran order, then hadith collections A-Z (the same order as the Collection screen's filter)
    compare: (labels) => {
      const asSource = (option: FacetOption): SourceFilter => ({
        kind: option.group === labels.surah ? 'surah' : 'hadith',
        name: option.label,
      })
      return (a, b) => compareSources(asSource(a), asSource(b))
    },
  },
  origin: {
    values: (dua) => {
      const origin = getDuaOrigin(dua)
      return [{ id: origin, label: origin }]
    },
    label: (value, labels) => labels.origin(value.id as DuaOrigin),
    compare: () => (a, b) => ORIGIN_ORDER.indexOf(a.id as DuaOrigin) - ORIGIN_ORDER.indexOf(b.id as DuaOrigin),
  },
}

export const FACET_KEYS = Object.keys(FACETS) as FacetKey[]

/** Runs `fn` for every filter and collects the results by filter. */
export const mapFacets = <T>(fn: (key: FacetKey) => T): Record<FacetKey, T> =>
  Object.fromEntries(FACET_KEYS.map((key) => [key, fn(key)])) as Record<FacetKey, T>

export const EMPTY_SELECTION: FacetSelection = mapFacets(() => [])

/** The options of one filter, with how many duas have each. Built from all duas, so they stay put while you filter. */
export function buildFacetOptions(
  duas: Dua[],
  key: FacetKey,
  userCollections: UserCollection[],
  labels: FacetLabels,
): FacetOption[] {
  const facet = FACETS[key]
  const found = new Map<string, FacetOption>()
  for (const dua of duas) {
    for (const value of facet.values(dua, userCollections)) {
      const existing = found.get(value.id)
      if (existing) existing.count += 1
      else found.set(value.id, { id: value.id, label: facet.label(value, labels), count: 1, group: value.group && labels[value.group] })
    }
  }
  return [...found.values()].sort(facet.compare(labels))
}

/** Duas that pass every filter that has something ticked. Within one filter, any ticked value is enough. */
export function filterDuas(duas: Dua[], selection: FacetSelection, userCollections: UserCollection[]): Dua[] {
  const active = FACET_KEYS.filter((key) => selection[key].length > 0)
  if (active.length === 0) return duas
  return duas.filter((dua) =>
    active.every((key) => FACETS[key].values(dua, userCollections).some((value) => selection[key].includes(value.id))),
  )
}
