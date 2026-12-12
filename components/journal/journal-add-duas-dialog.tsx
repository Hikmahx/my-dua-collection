import { JournalTextDialog } from '@/components/journal/journal-text-dialog'
import { MAX_JOURNAL_DUA_LENGTH } from '@/constants/journal'
import { useT } from '@/hooks/use-t'
import { formatJournalBullets, journalBullets, splitJournalDuas } from '@/lib/journal-utils'

interface JournalAddDuasDialogProps {
  visible: boolean
  onSave: (texts: string[]) => void
  onCancel: () => void
}

/** The "Add dua" dialog: one tall box that takes several duas at once, one per bullet point. */
export function JournalAddDuasDialog({ visible, onSave, onCancel }: JournalAddDuasDialogProps) {
  const t = useT()

  // empty when there is no dua in the box (only bullets), which keeps Save off
  const normalize = (text: string) => journalBullets(splitJournalDuas(text).map((dua) => ({ text: dua })))

  const getError = (text: string) => {
    const index = splitJournalDuas(text).findIndex((dua) => dua.length > MAX_JOURNAL_DUA_LENGTH)
    return index < 0 ? null : t('journal.duaTooLong', { number: index + 1, max: MAX_JOURNAL_DUA_LENGTH })
  }

  return (
    <JournalTextDialog
      visible={visible}
      title={t('journal.addDuaTitle')}
      initialText=''
      placeholder={t('journal.addDuasPlaceholder')}
      hint={t('journal.addDuasHint')}
      multiline
      format={formatJournalBullets}
      normalize={normalize}
      getSaveLabel={(text) => {
        const count = splitJournalDuas(text).length
        return count > 1 ? t('journal.saveDuas', { count }) : t('journal.save')
      }}
      getError={getError}
      onSave={(text) => onSave(splitJournalDuas(text))}
      onCancel={onCancel}
    />
  )
}
