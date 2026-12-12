/** A name as it is saved and compared: no spaces around it, and runs of spaces (or line breaks) made one. */
export const normalizeName = (name: string): string => name.trim().replace(/\s+/g, ' ')

/** Whether `name` is one of `names`, ignoring case and extra spaces. The one name check for collections and journal lists. */
export const isNameTaken = (name: string, names: readonly string[]): boolean => {
  const key = (value: string) => normalizeName(value).toLowerCase()
  const wanted = key(name)
  return names.some((existing) => key(existing) === wanted)
}

/** A name that is free: "Morning" becomes "Morning (2)", then "(3)", and so on, kept within `maxLength`. */
export function suggestFreeName(name: string, taken: readonly string[], maxLength: number): string {
  const base = normalizeName(name)
  if (!isNameTaken(base, taken)) return base
  for (let n = 2; n < 100; n += 1) {
    const suffix = ` (${n})`
    const candidate = `${base.slice(0, Math.max(1, maxLength - suffix.length)).trimEnd()}${suffix}`
    if (!isNameTaken(candidate, taken)) return candidate
  }
  return base
}
