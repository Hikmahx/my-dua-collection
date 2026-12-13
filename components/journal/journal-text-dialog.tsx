import { DialogCard } from '@/components/collection-edit/dialog-card'
import { PillButton } from '@/components/ui/pill-button'
import { useCollectionEditColors } from '@/hooks/use-collection-edit-colors'
import { useT } from '@/hooks/use-t'
import { normalizeName } from '@/lib/names'
import tw from '@/lib/tailwind'
import { useEffect, useState } from 'react'
import { Text, TextInput } from 'react-native'

interface JournalTextDialogProps {
  visible: boolean
  title: string
  /** The text to start from (empty for something new). */
  initialText: string
  placeholder: string
  /** The most characters the box takes (no limit when left out). */
  maxLength?: number
  /** A tall, several-line box (a dua) instead of a one-line field (a list name). */
  multiline?: boolean
  /** Text under the box that explains how to fill it in. */
  hint?: string
  /** Rewrites the text as it is typed (e.g. "* " into a bullet point). */
  format?: (text: string, previous: string) => string
  /** Cleans up the text before it is checked and saved. By default extra spaces and line breaks are removed. */
  normalize?: (text: string) => string
  /** The words on the Save button, for the cleaned-up text. */
  getSaveLabel?: (text: string) => string
  /** Returns why the cleaned-up text cannot be used (shown under the box), or null when it is fine. */
  getError?: (text: string) => string | null
  onSave: (text: string) => void
  onCancel: () => void
}

/**
 * The dialog behind "New list", "Rename list", "Add dua" and editing a dua: a title, one text box, Save and Cancel.
 * The text is cleaned up (see `normalize`), and Save stays off while the text is empty or `getError` refuses it.
 */
export function JournalTextDialog({
  visible,
  title,
  initialText,
  placeholder,
  maxLength,
  multiline = false,
  hint,
  format,
  normalize = normalizeName,
  getSaveLabel,
  getError,
  onSave,
  onCancel,
}: JournalTextDialogProps) {
  const c = useCollectionEditColors()
  const t = useT()
  const [text, setText] = useState(initialText)
  // set once Save is pressed: the dialog is still on screen while it fades out
  const [saved, setSaved] = useState(false)

  // opened again: start from the current text
  useEffect(() => {
    if (!visible) return
    setText(initialText)
    setSaved(false)
  }, [visible, initialText])

  const clean = normalize(text)
  // after Save the new name is in the lists already, so checking again would call it a duplicate of itself
  const error = clean && !saved ? (getError?.(clean) ?? null) : null
  const canSave = !!clean && !error
  const save = () => {
    if (!canSave || saved) return
    setSaved(true)
    onSave(clean)
  }

  return (
    <DialogCard visible={visible} onClose={onCancel}>
      <Text style={[tw`font-nunito-extrabold text-[20px] leading-[28px]`, { color: c.dialog.title }]}>{title}</Text>
      <TextInput
        value={text}
        onChangeText={(value) => setText(format ? format(value, text) : value)}
        maxLength={maxLength}
        placeholder={placeholder}
        placeholderTextColor={c.muted}
        autoFocus
        multiline={multiline}
        returnKeyType={multiline ? undefined : 'done'}
        onSubmitEditing={multiline ? undefined : save}
        accessibilityLabel={placeholder}
        style={[
          multiline
            ? tw`h-[220px] rounded-[12px] border px-[12px] py-[10px] mt-[16px] font-nunito text-[14px] leading-[20px]`
            : tw`h-[44px] rounded-[12px] border px-[12px] mt-[16px] font-nunito text-[14px]`,
          { backgroundColor: c.row, borderColor: error ? c.deleteText : c.inputBorder, color: c.text },
          multiline ? { textAlignVertical: 'top' } : null,
        ]}
      />
      {hint && <Text style={[tw`font-nunito text-[12px] leading-[17px] mt-[8px]`, { color: c.muted }]}>{hint}</Text>}
      {error && <Text style={[tw`font-nunito text-[12px] leading-[16px] mt-[6px]`, { color: c.deleteText }]}>{error}</Text>}
      <PillButton label={getSaveLabel?.(clean) ?? t('journal.save')} onPress={save} disabled={!canSave} backgroundColor={c.saveBg} textColor={c.saveText} style={tw`mt-[24px]`} />
      <PillButton label={t('common.cancel')} onPress={onCancel} backgroundColor={c.dialog.keepBg} textColor={c.dialog.keepText} style={tw`mt-[12px]`} />
    </DialogCard>
  )
}
