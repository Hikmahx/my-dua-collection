import { DeleteCollectionDialog } from '@/components/collection-edit/delete-collection-dialog'
import { EditCollectionSheet } from '@/components/collection-edit/edit-collection-sheet'
import { RemoveDuasDialog } from '@/components/collection-edit/remove-duas-dialog'
import { RenameCollectionDialog } from '@/components/collection-edit/rename-collection-dialog'
import { SelectActionBar } from '@/components/collection-edit/select-action-bar'
import { DuaListScreen } from '@/components/dua-list/dua-list-screen'
import { ExportCollectionModal } from '@/components/export/export-collection-modal'
import { ShareCollectionSheet } from '@/components/share/share-collection-sheet'
import { AFTER_MODAL_CLOSE_MS } from '@/constants/ui'
import { useCollections } from '@/hooks/use-collections'
import { useT } from '@/hooks/use-t'
import { useToast } from '@/hooks/use-toast'
import {
  getDuasInCollection,
  isEditableCollection,
} from '@/lib/collection-utils'
import type { FilterMenuOption, FilterMenuSection } from '@/lib/types'
import {
  removeCollection,
  removeDuasFromCollection,
  renameCollection,
  reorderCollection,
} from '@/redux/reducers/collectionsSlice'
import type { RootState } from '@/redux/store'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'

/** The duas of one collection (opened from a collection card on Home). */
export default function CollectionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const dispatch = useDispatch()
  const toast = useToast()
  const t = useT()
  const allDuas = useSelector((state: RootState) => state.duas.items)
  const { userCollections, getName, find } = useCollections()

  const duas = useMemo(
    () => getDuasInCollection(id, allDuas, userCollections),
    [allDuas, id, userCollections],
  )
  const editable = isEditableCollection(find(id))
  const name = getName(id)
  const [exportOpen, setExportOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

  // Edit collection (only for collections the user made): a sheet with Reorder, Add, Select, Rename and Delete
  const [editOpen, setEditOpen] = useState(false)
  const [reordering, setReordering] = useState(false)
  const [selecting, setSelecting] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [confirmingRemove, setConfirmingRemove] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [renaming, setRenaming] = useState(false)

  /** The sheet is a Modal, and a second Modal (or another screen) cannot open while it is still closing. */
  const afterSheet = (action: () => void) => {
    setEditOpen(false)
    setTimeout(action, AFTER_MODAL_CLOSE_MS)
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

  const toggleSelected = (duaId: string) =>
    setSelectedIds((current) => (current.includes(duaId) ? current.filter((item) => item !== duaId) : [...current, duaId]))

  // Every dua ticked: removing them deletes the collection too (a collection cannot exist without a dua)
  const removesAll = duas.length > 0 && selectedIds.length >= duas.length

  const removeSelected = () => {
    const count = selectedIds.length
    setConfirmingRemove(false)
    if (removesAll) {
      dispatch(removeCollection(id))
      toast.success(t('toast.collectionDeleted'))
      // back to Home: this screen is for a collection that is now gone
      router.dismissTo('/')
      return
    }
    dispatch(removeDuasFromCollection({ id, duaIds: selectedIds }))
    toast.success(t('toast.duasRemoved', { count }))
    stopSelecting()
  }

  const deleteCollection = () => {
    setConfirmingDelete(false)
    dispatch(removeCollection(id))
    toast.success(t('toast.collectionDeleted'))
    router.dismissTo('/')
  }

  const rename = (newName: string) => {
    setRenaming(false)
    dispatch(renameCollection({ id, name: newName }))
    toast.success(t('toast.collectionRenamed'))
  }

  // The dropdown has one entry for the collection's own editing: Edit collection (the sheet opens once the dropdown
  // has closed). Share works for every collection that has duas (pre-made or the user's own); its sheet opens the same way.
  const ownActions: FilterMenuOption[] = editable
    ? [
        {
          id: 'edit',
          label: t('collection.edit'),
          icon: 'pencil-outline',
          onSelect: () => setTimeout(() => setEditOpen(true), AFTER_MODAL_CLOSE_MS),
        },
      ]
    : []
  const shareAction: FilterMenuOption[] =
    duas.length > 0
      ? [
          {
            id: 'share',
            label: t('collection.share'),
            icon: 'share-variant-outline',
            onSelect: () => setTimeout(() => setShareOpen(true), AFTER_MODAL_CLOSE_MS),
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
          onSelect: () => setTimeout(() => setExportOpen(true), 350),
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
        footer={selecting ? <SelectActionBar count={selectedIds.length} onRemove={() => setConfirmingRemove(true)} /> : undefined}
      />

      {editable && (
        <>
          <EditCollectionSheet
            visible={editOpen}
            onClose={() => setEditOpen(false)}
            canReorder={duas.length > 1}
            canSelect={duas.length > 0}
            onReorder={startReordering}
            onAdd={addDuas}
            onSelect={startSelecting}
            onRename={() => afterSheet(() => setRenaming(true))}
            onDelete={() => afterSheet(() => setConfirmingDelete(true))}
          />
          <RemoveDuasDialog
            visible={confirmingRemove}
            collectionName={name}
            count={selectedIds.length}
            removesAll={removesAll}
            onRemove={removeSelected}
            onKeep={() => setConfirmingRemove(false)}
          />
          <DeleteCollectionDialog
            visible={confirmingDelete}
            collectionName={name}
            duaCount={duas.length}
            onDelete={deleteCollection}
            onKeep={() => setConfirmingDelete(false)}
          />
          <RenameCollectionDialog
            visible={renaming}
            collectionId={id}
            currentName={name}
            userCollections={userCollections}
            onSave={rename}
            onCancel={() => setRenaming(false)}
          />
        </>
      )}

      <ShareCollectionSheet
        visible={shareOpen}
        collectionId={id}
        collectionName={name}
        kindredAllowed={editable}
        duas={duas}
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
