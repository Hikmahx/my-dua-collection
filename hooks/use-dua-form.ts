import { useT } from '@/hooks/use-t'
import type { DraftOrigin, DuaDraft } from '@/lib/dua-draft'
import { MIN_DUA_TAGS } from '@/constants/dua-config'
import { isValidReference, REFERENCE_PLACEHOLDERS } from '@/lib/dua-utils'
import { infoToPlainText } from '@/lib/rich-text'
import type { Dua, DuaSource } from '@/redux/reducers/duasSlice'
import { useRef, useState } from 'react'
import { Alert, type TextInput } from 'react-native'

/** The fields of the form that an image scan or the AI can fill in. */
export type AutofillField = 'title' | 'arabicText' | 'transliteration' | 'translation' | 'source' | 'reference' | 'notes' | 'tags'

/**
 * The fields of the "Add dua" / "Edit dua" form, and what goes with them: the fields an image scan or the AI filled
 * in, the source that stays locked until the user confirms a change, and the checks before saving. `editing` is the
 * dua being edited (the fields start from it), `language` is the one chosen in Settings (the translation shown).
 */
export function useDuaForm(editing: Dua | undefined, language: string) {
  const t = useT()
  const initialNotes = useRef(editing?.info ? infoToPlainText(editing.info) : '').current

  const [title, setTitle] = useState(editing?.title ?? '')
  const [arabicText, setArabicText] = useState(editing?.arabicText ?? '')
  const [transliteration, setTransliteration] = useState(editing?.transliteration ?? '')
  const [translation, setTranslation] = useState(editing?.translations[language] ?? '')
  const [source, setSource] = useState<DuaSource | null>(editing?.source ?? null)
  const [reference, setReference] = useState(editing?.reference ?? '')
  const [notes, setNotes] = useState(initialNotes)
  const [tags, setTags] = useState<string[]>(editing?.tags ?? [])
  // Image and AI fill in this same form (like an autofill) and are saved as a dua with that origin
  const [draftOrigin, setDraftOrigin] = useState<DraftOrigin | null>(null)
  // The fields that still hold what the image or the AI put there. A field leaves the set once the user edits it
  const [autofilled, setAutofilled] = useState<ReadonlySet<AutofillField>>(new Set())
  // The source and reference that came from the image or the AI stay locked until the user confirms a change
  const [sourceLocked, setSourceLocked] = useState(false)
  const referenceInput = useRef<TextInput>(null)
  // What was asked on the AI screen (kept so "Back" from the filled-in form finds it again)
  const [aiPrompt, setAiPrompt] = useState('')

  /** The user changed a field: it no longer holds what the image or the AI put there. */
  const clearAutofill = (...fields: AutofillField[]) => {
    setAutofilled((current) => {
      if (!fields.some((field) => current.has(field))) return current
      const next = new Set(current)
      fields.forEach((field) => next.delete(field))
      return next
    })
  }

  /** The user types in a field: set it, and it is no longer "auto-filled". */
  const editField = (field: AutofillField, setter: (value: string) => void) => (value: string) => {
    setter(value)
    clearAutofill(field)
  }

  /** The user changed the tags: they no longer hold what the image or the AI suggested. */
  const changeTags = (next: string[]) => {
    setTags(next)
    clearAutofill('tags')
  }

  /** Fills the form with what the image scan or the AI returned. Both end up in this same form to be checked and edited. */
  const applyDraft = (draft: DuaDraft, origin: DraftOrigin) => {
    setTitle(draft.title)
    setArabicText(draft.arabicText)
    setTransliteration(draft.transliteration ?? '')
    setTranslation(draft.translation)
    setSource(draft.source ?? null)
    setReference(draft.reference ?? '')
    setNotes(draft.notes ?? '')
    setTags(draft.tags ?? [])

    const filled = new Set<AutofillField>(['arabicText'])
    if (draft.title) filled.add('title')
    if (draft.transliteration) filled.add('transliteration')
    if (draft.translation) filled.add('translation')
    if (draft.source) filled.add('source')
    if (draft.reference) filled.add('reference')
    if (draft.notes) filled.add('notes')
    if (draft.tags?.length) filled.add('tags')

    setAutofilled(filled)
    setSourceLocked(!!draft.source)
    setDraftOrigin(origin)
  }

  /** Empties the form and forgets where it came from (leaving the image or AI screen for the method list). */
  const resetForm = () => {
    setTitle('')
    setArabicText('')
    setTransliteration('')
    setTranslation('')
    setSource(null)
    setReference('')
    setNotes('')
    setTags([])
    setAiPrompt('')
    setDraftOrigin(null)
    setAutofilled(new Set())
    setSourceLocked(false)
  }

  /**
   * The source and reference of an image or AI dua are locked: changing them asks "are you sure?" once, and after
   * "Yes" they are the user's own. (A source check on the backend is planned, see the README's To do.)
   */
  const confirmSourceChange = (change: () => void) => {
    if (!sourceLocked) {
      change()
      return
    }
    Alert.alert(
      t('addDua.sourceLock.title'),
      t(draftOrigin === 'ai' ? 'addDua.sourceLock.aiBody' : 'addDua.sourceLock.imageBody'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('addDua.sourceLock.change'),
          style: 'destructive',
          onPress: () => {
            setSourceLocked(false)
            clearAutofill('source', 'reference')
            change()
          },
        },
      ],
    )
  }

  // Tap the selected source again to clear it (and its reference)
  const toggleSource = (value: DuaSource) =>
    confirmSourceChange(() => {
      setSource((current) => (current === value ? null : value))
      setReference('')
      clearAutofill('source', 'reference')
    })

  /** False (with a message shown) when the reference does not fit the chosen source. A source or reference left empty is fine. */
  const referenceIsValid = () => {
    if (!source || !reference.trim() || isValidReference(source, reference)) return true
    Alert.alert(t('addDua.invalidRefTitle'), t('addDua.invalidRefBody', { format: REFERENCE_PLACEHOLDERS[source] }))
    return false
  }

  /**
   * The checks before saving, for adding and editing alike: a title, the Arabic and a translation (`hasTranslation`),
   * at least one tag, then the reference. False (with a message shown) when the form cannot be saved yet.
   */
  const validate = (hasTranslation: boolean) => {
    if (!title.trim() || !arabicText.trim() || !hasTranslation) {
      Alert.alert(t('addDua.missingTitle'), t('addDua.missingBody'))
      return false
    }
    if (tags.length < MIN_DUA_TAGS) {
      Alert.alert(t('addDua.tagsMissingTitle'), t('addDua.tagsMissingBody'))
      return false
    }
    return referenceIsValid()
  }

  return {
    title,
    setTitle,
    arabicText,
    setArabicText,
    transliteration,
    setTransliteration,
    translation,
    setTranslation,
    source,
    reference,
    setReference,
    notes,
    setNotes,
    initialNotes,
    tags,
    changeTags,
    draftOrigin,
    autofilled,
    sourceLocked,
    referenceInput,
    aiPrompt,
    setAiPrompt,
    editField,
    applyDraft,
    resetForm,
    confirmSourceChange,
    toggleSource,
    validate,
  }
}
