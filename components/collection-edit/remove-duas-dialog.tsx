import { DestructiveDialog } from '@/components/collection-edit/destructive-dialog'
import { useT } from '@/hooks/use-t'

interface RemoveDuasDialogProps {
  visible: boolean
  collectionName: string
  /** How many duas were selected. */
  count: number
  /** True when the selection is every dua in the collection: removing them deletes the collection too. */
  removesAll: boolean
  onRemove: () => void
  onKeep: () => void
}

/**
 * "Remove 3 duas?" – asks before duas are taken out of a collection. The duas stay in the dua library and in their
 * other collections. When every dua is selected it says the collection goes too (a collection cannot be empty).
 * Tapping outside or the back button keeps the duas.
 */
export function RemoveDuasDialog({ visible, collectionName, count, removesAll, onRemove, onKeep }: RemoveDuasDialogProps) {
  const t = useT()

  const title = removesAll
    ? t('removeDuas.titleAll')
    : count === 1
      ? t('removeDuas.titleOne')
      : t('removeDuas.titleMany', { count })
  const body = removesAll
    ? t('removeDuas.bodyAll', { name: collectionName })
    : t(count === 1 ? 'removeDuas.bodyOne' : 'removeDuas.bodyMany', { name: collectionName })

  return (
    <DestructiveDialog
      visible={visible}
      title={title}
      body={body}
      confirmLabel={removesAll ? t('removeDuas.confirmAll') : t('removeDuas.confirm')}
      keepLabel={t('removeDuas.keep')}
      onConfirm={onRemove}
      onKeep={onKeep}
    />
  )
}
