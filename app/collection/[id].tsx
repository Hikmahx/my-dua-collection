import { useLocalizedDuas } from '@/hooks/use-localized-data'
import { CollectionFormDialog, type CollectionFormValues } from '@/components/collection-edit/collection-form-dialog'
import { DeleteCollectionDialog } from '@/components/collection-edit/delete-collection-dialog'
import { EditCollectionSheet } from '@/components/collection-edit/edit-collection-sheet'
import { EditDuaPicker } from '@/components/collection-edit/edit-dua-picker'
import { PermanentDeleteDialog } from '@/components/collection-edit/permanent-delete-dialog'
import { RemoveDuasDialog } from '@/components/collection-edit/remove-duas-dialog'
import { SelectActionBar } from '@/components/collection-edit/select-action-bar'
import { DuaListScreen } from '@/components/dua-list/dua-list-screen'
import { ExportCollectionModal } from '@/components/export/export-collection-modal'
import { ShareCollectionSheet } from '@/components/share/share-collection-sheet'
import { NEW_COLLECTION_ICON_KEY } from '@/constants/collections'
import { AFTER_MODAL_CLOSE_MS } from '@/constants/ui'
import { useCollections } from '@/hooks/use-collections'
import { useT } from '@/hooks/use-t'
import { useToast } from '@/hooks/use-toast'
import { getDuasInCollection, getOnlyHereDuaIds, isEditableCollection, previewDuaDeletion } from '@/lib/collection-utils'
import { toggleInList } from '@/lib/list'
import type { FilterMenuOption, FilterMenuSection } from '@/lib/types'
import { removeDuasFromCollection, reorderCollection, updateCollection } from '@/redux/reducers/collectionsSlice'
import { isBuiltInDuaId, type Dua } from '@/redux/reducers/duasSlice'
import type { AppDispatch, RootState } from '@/redux/store'
import { deleteUserCollection, deleteUserDuas, takeDuasOutOfCollection } from '@/redux/thunks'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Alert } from 'react-native'
import { useDispatch, useSelector } from 'react-redux'

/** The duas of one collection (opened from a collection card on Home). */
export default function CollectionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const toast = useToast()
  const t = useT()
  const allDuas = useLocalizedDuas()
  const { userCollections, getName, find } = useCollections()

  const liveDuas = useMemo(
    () => getDuasInCollection(id, allDuas, userCollections),
    [allDuas, id, userCollections],
  )
  const liveCollection = find(id)
  const live = {
    name: getName(id),
    iconKey: liveCollection?.iconKey ?? NEW_COLLECTION_ICON_KEY,
    duas: liveDuas,
    editable: isEditableCollection(liveCollection),
  }
  // A collection that was just deleted (or emptied) is gone from the store while this screen is still sliding away:
  // keep showing what it had, instead of an empty list titled with the collection's raw id
  const lastSeen = useRef(live)
  useEffect(() => {
    if (liveCollection) lastSeen.current = live
  })
  const { name, iconKey, duas, editable } = liveCollection ? live : lastSeen.current
  // the duas of this collection that can be edited: the ones the user added (pre-made duas are read only)
  const editableDuas = useMemo(() => duas.filter((dua) => !isBuiltInDuaId(dua.id)), [duas])
  const [exportOpen, setExportOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

  // Edit collection (only for collections the user made): a sheet with Reorder, Add, Select, Edit name and icon and Delete
  const [editOpen, setEditOpen] = useState(false)
  const [reordering, setReordering] = useState(false)
  const [selecting, setSelecting] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [confirmingRemove, setConfirmingRemove] = useState(false)
  const [confirmingPurge, setConfirmingPurge] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [pickingDua, setPickingDua] = useState(false)
  const [renaming, setRenaming] = useState(false)

  /** A Modal (or another screen) cannot open while the menu or sheet that opened it is still closing. */
  const later = (action: () => void) => setTimeout(action, AFTER_MODAL_CLOSE_MS)

  /** The sheet is a Modal, and a second Modal (or another screen) cannot open while it is still closing. */
  const afterSheet = (action: () => void) => {
    setEditOpen(false)
    later(action)
  }

  const startReordering = () => {
    setEditOpen(false)
    setReordering(true)
  }

  // Add duas opens the "Choose how you'd like to add your dua" sheet; the new dua goes into this collection
  const addDuas = () => afterSheet(() => router.push({ pathname: '/modal', params: { collection: id } }))

  const startSelecting = () => {
    setEditOpen(false)
    setSelectedIds([])
    setSelecting(true)
  }

  const stopSelecting = () => {
    setSelecting(false)
    setSelectedIds([])
  }

  const toggleSelected = (duaId: string) => setSelectedIds((current) => toggleInList(current, duaId))

  // Every dua ticked: removing them deletes the collection too (a collection cannot exist without a dua)
  // (ids this device cannot show are never ticked, so a collection that has some is kept)
  const storedIds = userCollections.find((collection) => collection.id === id)?.duaIds ?? []
  const removesAll = storedIds.length > 0 && storedIds.every((duaId) => selectedIds.includes(duaId))

  // Only duas the user added can be deleted for good; pre-made ones can only leave this collection
  const deletableIds = selectedIds.filter((duaId) => !isBuiltInDuaId(duaId))
  const premadeIds = selectedIds.filter(isBuiltInDuaId)
  const deletion = previewDuaDeletion(deletableIds, id, userCollections)

  /**
   * A dua the user added must stay in at least one collection. True (after telling the user) when some of these duas
   * are in no other collection than this one, so taking them out of it or deleting it is refused.
   */
  const blockedByOnlyHere = (duaIds: string[]) => {
    const stuck = getOnlyHereDuaIds(duaIds, id, allDuas, userCollections)
    if (stuck.length === 0) return false
    Alert.alert(t('removeDuas.onlyHereTitle'), t('removeDuas.onlyHereBody', { count: stuck.length }))
    return true
  }

  /** "Remove from collection": asks first, unless a dua the user added would be left in no collection. */
  const askRemove = () => {
    if (!blockedByOnlyHere(selectedIds)) setConfirmingRemove(true)
  }

  /** "Delete collection": asks first, unless a dua the user added would be left in no collection. */
  const askDelete = () => {
    if (!blockedByOnlyHere(duas.map((dua) => dua.id))) setConfirmingDelete(true)
  }

  /** The collection is gone: say so and go back to Home (this screen is for a collection that no longer exists). */
  const leaveDeletedCollection = () => {
    toast.success(t('toast.collectionDeleted'))
    router.dismissTo('/')
  }

  /** "Permanently remove": deletes the duas the user added everywhere; the pre-made ones just leave this collection. */
  const deleteSelected = () => {
    setConfirmingPurge(false)
    if (premadeIds.length > 0) dispatch(removeDuasFromCollection({ id, duaIds: premadeIds }))
    const deleted = dispatch(deleteUserDuas(deletableIds))
    toast.success(t('toast.duasDeleted', { count: deleted }))
    // every dua is gone from it, so the collection is too (a collection cannot be empty): back to Home
    if (removesAll) router.dismissTo('/')
    else stopSelecting()
  }

  const editDua = (dua: Dua) => {
    setPickingDua(false)
    later(() => router.push({ pathname: '/modal', params: { edit: dua.id } }))
  }

  const removeSelected = () => {
    const count = selectedIds.length
    setConfirmingRemove(false)
    // the rule that a dua you added stays in a collection is enforced by the thunk too (askRemove already told the user)
    if (!dispatch(takeDuasOutOfCollection(id, selectedIds))) return
    // taking out every dua deletes the collection (a collection cannot be empty)
    if (removesAll) {
      leaveDeletedCollection()
      return
    }
    toast.success(t('toast.duasRemoved', { count }))
    stopSelecting()
  }

  const deleteCollection = () => {
    setConfirmingDelete(false)
    // the rule that a dua you added stays in a collection is enforced by the thunk too (askDelete already told the user)
    if (dispatch(deleteUserCollection(id))) leaveDeletedCollection()
  }

  const saveNameAndIcon = (values: CollectionFormValues) => {
    setRenaming(false)
    if (values.name === name && values.iconKey === iconKey) return
    dispatch(updateCollection({ id, ...values }))
    toast.success(t('toast.collectionUpdated'))
  }

  // The dropdown has one entry for the collection's own editing: Edit collection (the sheet opens once the dropdown
  // has closed). Share is only for the user's own collections that have duas (it sends them to kindred; there is no
  // picture or app sharing for a collection, and pre-made collections have no Share entry); its sheet opens the same way.
  const ownActions: FilterMenuOption[] = editable
    ? [
        {
          id: 'edit',
          label: t('collection.edit'),
          icon: 'pencil-outline',
          onSelect: () => later(() => setEditOpen(true)),
        },
      ]
    : []
  const shareAction: FilterMenuOption[] =
    editable && duas.length > 0
      ? [
          {
            id: 'share',
            label: t('collection.share'),
            icon: 'share-variant-outline',
            onSelect: () => later(() => setShareOpen(true)),
          },
        ]
      : []
  const menuActions = [...ownActions, ...shareAction]

  // Export sits under Appearance and works for every collection, pre-made or the user's own. The dialog opens once
  // the dropdown has finished closing (two native modals cannot overlap on iOS).
  const footerSections: FilterMenuSection[] = [
    {
      id: 'export',
      title: t('export.menuTitle'),
      options: [
        {
          id: 'export-pdf',
          label: t('export.menuPdf'),
          icon: 'file-export-outline',
          onSelect: () => later(() => setExportOpen(true)),
        },
      ],
    },
  ]

  return (
    <>
      <DuaListScreen
        title={name}
        listId={id}
        duas={duas}
        onBack={() => router.back()}
        emptyMessage={t('collection.empty')}
        menuActions={menuActions}
        footerSections={footerSections}
        onReorder={editable ? (ids) => dispatch(reorderCollection({ id, duaIds: ids })) : undefined}
        reordering={reordering}
        onReorderingChange={setReordering}
        selectMode={
          editable
            ? { active: selecting, selectedIds, onToggle: toggleSelected, onCancel: stopSelecting }
            : undefined
        }
        footer={
          selecting ? (
            <SelectActionBar
              count={selectedIds.length}
              deletableCount={deletableIds.length}
              onRemove={askRemove}
              onDelete={() => setConfirmingPurge(true)}
            />
          ) : undefined
        }
      />

      {editable && (
        <>
          <EditCollectionSheet
            visible={editOpen}
            onClose={() => setEditOpen(false)}
            canReorder={duas.length > 1}
            canSelect={duas.length > 0}
            canEditDua={editableDuas.length > 0}
            onReorder={startReordering}
            onAdd={addDuas}
            onSelect={startSelecting}
            onEditDua={() => afterSheet(() => setPickingDua(true))}
            onRename={() => afterSheet(() => setRenaming(true))}
            onDelete={() => afterSheet(askDelete)}
          />
          <RemoveDuasDialog
            visible={confirmingRemove}
            collectionName={name}
            count={selectedIds.length}
            removesAll={removesAll}
            onRemove={removeSelected}
            onKeep={() => setConfirmingRemove(false)}
          />
          <PermanentDeleteDialog
            visible={confirmingPurge}
            collectionName={name}
            deleteCount={deletableIds.length}
            premadeCount={premadeIds.length}
            otherCollectionCount={deletion.otherCollections.length}
            emptiedCollectionNames={deletion.emptiedCollections.map((collection) => collection.name)}
            deletesThisCollection={removesAll}
            onConfirm={deleteSelected}
            onCancel={() => setConfirmingPurge(false)}
          />
          <EditDuaPicker
            visible={pickingDua}
            duas={editableDuas}
            onSelect={editDua}
            onClose={() => setPickingDua(false)}
          />
          <DeleteCollectionDialog
            visible={confirmingDelete}
            collectionName={name}
            duaCount={duas.length}
            onDelete={deleteCollection}
            onKeep={() => setConfirmingDelete(false)}
          />
          <CollectionFormDialog
            visible={renaming}
            collection={{ id, name, iconKey }}
            onSave={saveNameAndIcon}
            onCancel={() => setRenaming(false)}
          />
        </>
      )}

      <ShareCollectionSheet
        visible={shareOpen}
        collectionId={id}
        onClose={() => setShareOpen(false)}
      />
      <ExportCollectionModal
        visible={exportOpen}
        collectionName={name}
        duas={duas}
        onClose={() => setExportOpen(false)}
      />
    </>
  )
}
