/**
 * Builds the `plural` helper of a language. `isSingular` says which counts take the singular form: French
 * treats 0 and 1 as singular, Spanish only 1. `many` is the singular with an s unless given.
 * Used by the function texts in locales/<code>.ts, e.g. plural(count, 'dua') -> 'dua' or 'duas'.
 */
export const makePlural =
  (isSingular: (count: number) => boolean) =>
  (count: number, one: string, many = `${one}s`) =>
    isSingular(count) ? one : many
