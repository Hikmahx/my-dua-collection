import {
  loadCollectionOrder,
  loadCollections,
  loadCollectionTombstones,
  saveCollectionOrder,
  saveCollections,
  saveCollectionTombstones,
} from '@/lib/collections-storage'
import { setCollectionOrder, setCollections, setCollectionTombstones } from '@/redux/reducers/collectionsSlice'
import type { RootState } from '@/redux/store'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

/**
 * Restores the collections the user made, and the order of the collections on Home, on launch and saves every
 * later change (edit, delete, a dua added, a new order). Returns true once the saved ones have been loaded.
 *
 * A change is saved right away (no delay): a new dua and its new collection are created in the same
 * step, and the duas are saved right away too, so the two stay together if the app is closed.
 */
export function useCollectionsPersistence(): boolean {
  const dispatch = useDispatch()
  const collections = useSelector((state: RootState) => state.collections.items)
  const order = useSelector((state: RootState) => state.collections.order)
  const deleted = useSelector((state: RootState) => state.collections.deleted)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([loadCollections(), loadCollectionOrder(), loadCollectionTombstones()]).then(([saved, savedOrder, savedDeleted]) => {
      if (!active) return
      // the collections first: the order drops the ids of collections that do not exist
      if (saved) dispatch(setCollections(saved))
      if (savedOrder) dispatch(setCollectionOrder(savedOrder))
      dispatch(setCollectionTombstones(savedDeleted))
      setReady(true)
    })
    return () => {
      active = false
    }
  }, [dispatch])

  useEffect(() => {
    if (!ready) return
    saveCollections(collections)
  }, [collections, ready])

  useEffect(() => {
    if (!ready) return
    saveCollectionOrder(order)
  }, [order, ready])

  useEffect(() => {
    if (!ready) return
    saveCollectionTombstones(deleted)
  }, [deleted, ready])

  return ready
}
