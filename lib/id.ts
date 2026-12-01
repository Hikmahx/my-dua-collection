/** A new id like `dua-lq3x9k-a8f2cd`: the time in base 36 plus a random part, so two ids made in the same millisecond differ. */
export const createId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
