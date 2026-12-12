import { useCallback, useState } from 'react'

/**
 * What a "delete these?" dialog is asking about. The items stay after it closes, so its text does not change (to
 * "Delete 0 lists?") while it fades out and the selection behind it is already cleared.
 */
export function useDeleteConfirm<T>() {
  const [items, setItems] = useState<T[]>([])
  const [visible, setVisible] = useState(false)

  const ask = useCallback((next: T[]) => {
    setItems(next)
    setVisible(true)
  }, [])
  const close = useCallback(() => setVisible(false), [])

  return { items, visible, ask, close }
}
