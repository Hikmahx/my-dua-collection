/** The list without `item` when it is in it, otherwise with `item` added at the end (a tick box that was tapped). */
export const toggleInList = <T>(list: readonly T[], item: T): T[] =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item]
