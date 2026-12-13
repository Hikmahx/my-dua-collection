import type { CollectionFormValues } from '@/components/collection-edit/collection-form-dialog'
import { createCollectionId } from '@/lib/collection-utils'
import type { NewCollectionDraft } from '@/redux/reducers/duasSlice'
import { useCallback, useState } from 'react'

/**
 * Opens and closes the "new collection" dialog (`CollectionFormDialog`) shared by the add-dua form ("+" pill), the
 * "Save to collection" sheet and the accept-a-dua sheet. `open` is for the button that starts it; spread
 * `dialogProps` on the dialog. `onCreate` gets the new collection (its id, valid name and chosen icon) when the
 * user saves it; nothing exists until the screen that owns it saves. `pendingNames` are names that are taken too,
 * though they do not exist yet.
 */
export function useNewCollectionDialog(onCreate: (draft: NewCollectionDraft) => void, pendingNames: string[] = []) {
  const [visible, setVisible] = useState(false)

  const open = useCallback(() => setVisible(true), [])
  const close = useCallback(() => setVisible(false), [])

  const dialogProps = {
    visible,
    pendingNames,
    onSave: ({ name, iconKey }: CollectionFormValues) => {
      onCreate({ id: createCollectionId(), name, iconKey })
      close()
    },
    onCancel: close,
  }

  return { open, close, dialogProps }
}
