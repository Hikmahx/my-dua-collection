import { loadCachedDuas, saveCachedDuas } from '@/lib/duas-storage'
import { setDuas, setDuasSyncMeta, setFavoriteOrder } from '@/redux/reducers/duasSlice'
import type { RootState } from '@/redux/store'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

/**
 * Restores the cached duas on launch (the first launch falls back to data/dua.json) and saves every later change
 * (add, edit, remove, favorite, ...). Returns true once the saved ones have been loaded.
 */
export function useDuasPersistence(): boolean {
  const dispatch = useDispatch()
  const duas = useSelector((state: RootState) => state.duas.items)
  const favoriteOrder = useSelector((state: RootState) => state.duas.favoriteOrder)
  const favoritesUpdatedAt = useSelector((state: RootState) => state.duas.favoritesUpdatedAt)
  const deleted = useSelector((state: RootState) => state.duas.deleted)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    loadCachedDuas().then((cached) => {
      if (!active) return
      if (cached) {
        dispatch(setDuas(cached.duas))
        dispatch(setFavoriteOrder(cached.favoriteOrder))
        // last: restoring the duas and the order above can touch `favoritesUpdatedAt`, the saved value is the true one
        dispatch(setDuasSyncMeta({ favoritesUpdatedAt: cached.favoritesUpdatedAt, deleted: cached.deleted }))
      }
      setReady(true)
    })
    return () => {
      active = false
    }
  }, [dispatch])

  useEffect(() => {
    if (!ready) return
    saveCachedDuas(duas, favoriteOrder, { favoritesUpdatedAt, deleted })
  }, [duas, favoriteOrder, favoritesUpdatedAt, deleted, ready])

  return ready
}
