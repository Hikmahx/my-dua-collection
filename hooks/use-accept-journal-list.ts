import { MAX_JOURNAL_LIST_NAME_LENGTH, MAX_JOURNAL_LISTS } from '@/constants/journal'
import type { Share } from '@/data'
import { useJournal } from '@/hooks/use-journal'
import { useKindredActions } from '@/hooks/use-kindred-actions'
import { useT } from '@/hooks/use-t'
import { useToast } from '@/hooks/use-toast'
import { createId } from '@/lib/id'
import { suggestJournalListName } from '@/lib/journal-utils'
import { buildReceivedJournalList, type SharedJournalItem } from '@/lib/shares'
import { journalListReceived } from '@/redux/reducers/journalSlice'
import { useDispatch } from 'react-redux'

/**
 * Accepting a shared Dua journal list. A journal holds 10 lists, so with 10 already nothing is added: the person is told
 * to delete one and the share stays pending. Otherwise the list is added at once as their own copy (a name they already
 * have becomes "Name (2)"), and the share becomes "accepted".
 */
export function useAcceptJournalList(): { accept: (share: Share, item: SharedJournalItem) => void } {
  const t = useT()
  const toast = useToast()
  const dispatch = useDispatch()
  const actions = useKindredActions()
  const { lists } = useJournal()

  const accept = async (share: Share, item: SharedJournalItem) => {
    if (lists.length >= MAX_JOURNAL_LISTS) {
      toast.error(t('inbox.journalFull', { max: MAX_JOURNAL_LISTS }))
      return
    }
    const result = await actions.acceptJournalShare(share)
    if (!result) return
    if (result === 'failed') return toast.error(t('inbox.answerFailed'))
    if (result === 'rejected') return toast.info(t('inbox.shareGone'))
    const name = suggestJournalListName(
      item.name,
      lists.map((list) => list.name),
      MAX_JOURNAL_LIST_NAME_LENGTH,
    )
    dispatch(journalListReceived(buildReceivedJournalList(item, share.senderId, createId('journal'), name, () => createId('jdua'))))
    toast.success(t('inbox.addedJournal', { name }))
  }

  return { accept }
}
