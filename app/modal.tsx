import { AiDuaStep } from '@/components/add-dua/ai-dua-step'
import { AutofillBanner } from '@/components/add-dua/autofill-banner'
import { CollectionField } from '@/components/add-dua/collection-field'
import { ExistingDuaPicker } from '@/components/add-dua/existing-dua-picker'
import { FormField, FormInput } from '@/components/add-dua/form-field'
import { TagsInput } from '@/components/add-dua/tags-input'
import { ImageDuaStep } from '@/components/add-dua/image-dua-step'
import { AddDuaOptionRow } from '@/components/ui/add-dua-option-row'
import { Dropdown } from '@/components/ui/dropdown'
import { ToastHost } from '@/components/ui/toast-host'
import { useAddDuaColors } from '@/hooks/use-add-dua-colors'
import { useCollectionChoice, type ChosenCollections } from '@/hooks/use-collection-choice'
import { useDuaForm } from '@/hooks/use-dua-form'
import { useDuplicateDuaGuard } from '@/hooks/use-duplicate-dua-guard'
import { useT } from '@/hooks/use-t'
import { useToast } from '@/hooks/use-toast'
import { COLLECTION_NAME_ERROR_KEYS } from '@/lib/collection-utils'
import { getLanguage } from '@/constants/languages'
import { createDuaId, getShownTranslation, REFERENCE_PLACEHOLDERS, SOURCE_LABELS } from '@/lib/dua-utils'
import type { DraftOrigin, DuaDraft } from '@/lib/dua-draft'
import { normalizeArabicForComparison } from '@/lib/dua-duplicates'
import { toggleInList } from '@/lib/list'
import { plainTextToInfo } from '@/lib/rich-text'
import tw from '@/lib/tailwind'
import { isBuiltInDuaId, updateDua, type Dua, type DuaSource } from '@/redux/reducers/duasSlice'
import type { AppDispatch, RootState } from '@/redux/store'
import { createDuaInCollections, saveExistingDuasToCollections } from '@/redux/thunks'
import { BerkshireSwash_400Regular } from '@expo-google-fonts/berkshire-swash'
import {
  NunitoSans_400Regular,
  NunitoSans_700Bold,
} from '@expo-google-fonts/nunito-sans'
import { useFonts } from 'expo-font'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useEffect, useRef, useState } from 'react'
import {
  Alert,
  Animated,
  useWindowDimensions,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native'
import { useDispatch, useSelector } from 'react-redux'
import { useScreenInsets } from '@/hooks/use-screen-insets'


/** The add-dua form (New and Existing) is at least this share of the screen tall. */
const FORM_SHEET_FRACTION = 0.9

/**
 * How tall the sheet is for each step: a share of the screen, but never less than the step needs (so on a short
 * screen the choices and the form are not cut off) and never more than the screen under the status bar.
 */
const SHEET_STEPS = {
  method: { fraction: 0.4, min: 470 },
  upload: { fraction: 0.62, min: 500 },
  ai: { fraction: 0.72, min: 560 },
  manual: { fraction: FORM_SHEET_FRACTION, min: 640 },
  existing: { fraction: FORM_SHEET_FRACTION, min: 700 },
} as const

/** Manual form: a dua that is not in the app yet, or duas that already are. */
type DuaMode = 'new' | 'existing'

export default function AddDuaModal() {
  const c = useAddDuaColors()
  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const language = useSelector((state: RootState) => state.settings.translationLanguage)
  const t = useT()
  const insets = useScreenInsets()
  const { height: screenHeight } = useWindowDimensions()
  const toast = useToast()
  // Opened from a collection's "Add duas": the dua goes into that collection. Opened with `edit` (a dua id, from a
  // collection's "Edit a dua"): the same form edits that dua instead, without the add choices
  const { collection, edit } = useLocalSearchParams<{ collection?: string; edit?: string }>()
  const collections = useCollectionChoice(collection ? [collection] : [])
  // Only a dua the user added can be edited: pre-made duas are read only
  const editing = useSelector((state: RootState) => {
    const dua = edit ? state.duas.items.find((item) => item.id === edit) : undefined
    return dua && !isBuiltInDuaId(dua.id) ? dua : undefined
  })

  // Editing a dua that has no translation in the language chosen in Settings (one added or received in another
  // language): its text in that language is shown as the hint, to translate from
  const otherTranslation = editing && editing.translations[language] === undefined ? getShownTranslation(editing, language) : undefined

  const [fontsLoaded] = useFonts({
    BerkshireSwash_400Regular,
    NunitoSans_400Regular,
    NunitoSans_700Bold,
  })

  // "New": the form fields (and the image / AI autofill and source lock that go with them)
  const form = useDuaForm(editing, language)
  const {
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
    info,
    setInfo,
    initialInfo,
    tags,
    changeTags,
    draftOrigin,
    autofilled,
    sourceLocked,
    referenceInput,
    aiPrompt,
    setAiPrompt,
    editField,
    confirmSourceChange,
    toggleSource,
  } = form

  const [duaMode, setDuaMode] = useState<DuaMode>('new')
  // "Existing": the ids of the duas picked from the list
  const [existingDuaIds, setExistingDuaIds] = useState<string[]>([])
  const [selectedMethod, setSelectedMethod] = useState<
    'upload' | 'ai' | 'manual' | null
  >(edit ? 'manual' : null)

  // asked to edit a dua that is not there (deleted) or cannot be edited: nothing to show
  useEffect(() => {
    if (edit && !editing) router.back()
  }, [edit, editing, router])

  const sheetHeight = useRef(new Animated.Value(screenHeight * 0.5)).current

  useEffect(() => {
    const step =
      selectedMethod === 'manual'
        ? SHEET_STEPS[duaMode === 'existing' ? 'existing' : 'manual']
        : selectedMethod
          ? SHEET_STEPS[selectedMethod]
          : SHEET_STEPS.method
    // the sheet reaches down behind the system buttons, so it is taller by their height
    const wanted = Math.max(screenHeight * step.fraction, step.min) + insets.bottom
    Animated.timing(sheetHeight, {
      toValue: Math.min(wanted, screenHeight - insets.top),
      duration: 300,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }).start()
  }, [duaMode, selectedMethod, sheetHeight, insets.bottom, insets.top, screenHeight])

  const toggleExistingDua = (id: string) => setExistingDuaIds((current) => toggleInList(current, id))

  // The user chose the dua that already exists instead of adding a copy: switch to "Existing" with
  // it selected. The collections they picked stay as they are (they are shared by both forms)
  const duplicateGuard = useDuplicateDuaGuard(
    (existing) => {
      setDuaMode('existing')
      setExistingDuaIds((current) => (current.includes(existing.id) ? current : [...current, existing.id]))
    },
    // editing: the dua being edited is not compared with itself, and the dialog asks to keep editing or save anyway
    { ignoreId: editing?.id, editing: !!editing },
  )

  /** Fills the form with what the image scan or the AI returned, and shows it (both end up in the manual form). */
  const applyDraft = (draft: DuaDraft, origin: DraftOrigin) => {
    form.applyDraft(draft, origin)
    setDuaMode('new')
    setSelectedMethod('manual')
  }

  // Back: from a filled-in form to the image or AI screen it came from, otherwise to the list of methods
  const goBack = () => {
    if (editing) {
      router.back()
      return
    }
    if (selectedMethod === 'manual' && draftOrigin) {
      setSelectedMethod(draftOrigin === 'image' ? 'upload' : 'ai')
      return
    }
    if (draftOrigin) form.resetForm()
    setSelectedMethod(null)
  }

  /** The collections to save into, or null (with a message shown) when none is chosen yet. */
  const requireCollections = (): ChosenCollections | null => {
    const chosen = collections.resolve()
    // A dua always belongs to at least one of the user's collections
    if (chosen.isEmpty) {
      Alert.alert(t('addDua.chooseCollectionTitle'), t('addDua.chooseCollectionBody'))
      return null
    }
    return chosen
  }

  /** A save went through: say so and close the form. */
  const closeWithToast = (successBody: string) => {
    toast.success(successBody)
    router.back()
  }

  /** Shows the result of an add: a message and close the form, or an error and stay. */
  const finishSave = (saved: boolean, successBody: string) => {
    if (!saved) {
      Alert.alert(t('addDua.saveFailedTitle'), t('addDua.saveFailedBody'))
      return
    }
    closeWithToast(successBody)
  }

  // The dua and its new collections are saved in one step: either both exist afterwards or neither
  // does. Backing out of the form (Cancel, the X, the backdrop) never reaches this point, so a
  // collection typed with "+" is simply forgotten
  const saveNewDua = (chosen: ChosenCollections) => {
    const newDua: Dua = {
      id: createDuaId(),
      title: title.trim(),
      arabicText: arabicText.trim(),
      ...(transliteration.trim() && { transliteration: transliteration.trim() }),
      translations: { [language]: translation.trim() },
      // The user's collections list their duas themselves (`duaIds`); `collection` is for pre-made ones
      collection: [],
      tags,
      origin: draftOrigin ?? 'manual',
      isFavorite: false,
      ...(source && { source }),
      ...(source && reference.trim() && { reference: reference.trim() }),
      ...(info.trim() && { info: plainTextToInfo(info) }),
    }
    finishSave(
      dispatch(createDuaInCollections(newDua, chosen.existingIds, chosen.newCollections)),
      t('addDua.successBody'),
    )
  }

  const handleAddNewDua = () => {
    if (!form.validate(!!translation.trim())) return

    const chosen = requireCollections()
    if (!chosen) return

    // Last step before saving: is it already in the app? (Image and AI do the same once their
    // Arabic text is extracted or generated: duplicateGuard.checkBeforeSave(text, save))
    duplicateGuard.checkBeforeSave(arabicText, () => saveNewDua(chosen))
  }

  /** Saves the changes to the dua being edited. It changes everywhere the dua is (every collection, Favorites). */
  const handleEditDua = () => {
    if (!editing) return
    // the translation of the language chosen in Settings; the other languages are left as they are
    const translations = { ...editing.translations }
    if (translation.trim()) translations[language] = translation.trim()
    else delete translations[language]

    if (!form.validate(Object.values(translations).some(Boolean))) return

    const updated: Dua = {
      ...editing, // keeps the id, where it came from, Favorites and everything the form does not show
      title: title.trim(),
      arabicText: arabicText.trim(),
      transliteration: transliteration.trim() || undefined,
      translations,
      tags,
      source: source ?? undefined,
      reference: source && reference.trim() ? reference.trim() : undefined,
      // the note is only rewritten when it was changed, so formatting the form cannot show is not lost
      info: info === initialInfo ? editing.info : info.trim() ? plainTextToInfo(info) : undefined,
    }
    const save = () => {
      dispatch(updateDua(updated))
      closeWithToast(t('toast.duaUpdated'))
    }

    // Changing the Arabic into (nearly) another dua's Arabic gets the same warning as adding one. Editing other
    // fields does not, so a dua that was already close to another is not questioned every time it is edited
    const arabicChanged =
      normalizeArabicForComparison(arabicText) !== normalizeArabicForComparison(editing.arabicText)
    if (arabicChanged) duplicateGuard.checkBeforeSave(arabicText, save)
    else save()
  }

  const handleAddExistingDuas = () => {
    if (existingDuaIds.length === 0) {
      Alert.alert(t('addDua.chooseDuaTitle'), t('addDua.chooseDuaBody'))
      return
    }
    const chosen = requireCollections()
    if (!chosen) return

    // `added` counts the duas that really joined a collection: the ones that were in all of them already do not count
    const result = dispatch(saveExistingDuasToCollections(existingDuaIds, chosen.existingIds, chosen.newCollections))
    if (!result.ok) {
      if (result.reason === 'nothingNew') Alert.alert(t('addDua.nothingNewTitle'), t('addDua.nothingNewBody'))
      else if (result.reason === 'invalid') Alert.alert(t('addDua.saveFailedTitle'), t('addDua.saveFailedBody'))
      else Alert.alert(t('addDua.saveFailedTitle'), t(COLLECTION_NAME_ERROR_KEYS[result.reason]))
      return
    }
    closeWithToast(t('addDua.existingSuccessBody', { count: result.added }))
  }

  if (!fontsLoaded) {
    return (
      <View style={tw`flex-1 items-center justify-center ${c.isDark ? 'bg-very-dark-bg' : 'bg-light-bg'}`}>
        <Text style={tw`${c.text}`}>{t('common.loading')}</Text>
      </View>
    )
  }

  const sheetBg = c.isDark ? '#00242F' : '#FFFFFF'

  return (
    <View style={tw`flex-1`}>
      {/* This screen covers the app's own toasts, so it draws them itself */}
      <ToastHost />
      {/* Faded black backdrop - tap to close */}
      <Pressable
        style={[
          tw`absolute inset-0`,
          { backgroundColor: 'rgba(0,0,0,0.5)' },
        ]}
        onPress={() => router.back()}
      />
      {/* Bottom sheet, taller for the form (it moves up with the keyboard) */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        pointerEvents='box-none'
        style={tw`flex-1 justify-end`}
      >
      <Animated.View
        style={[
          tw`left-0 right-0 rounded-t-3xl overflow-hidden`,
          {
            height: sheetHeight,
            backgroundColor: sheetBg,
          },
        ]}
      >
      <ScrollView
        keyboardShouldPersistTaps='handled'
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 + insets.bottom }}
        style={tw`flex-1`}
      >
        {/* Method Selection - Only show if not already selected */}
        {!selectedMethod ? (
          <View style={tw`px-6 pt-6`}>
            <Text
              style={[tw`text-lg font-bold ${c.text} mb-2 text-center`, { paddingHorizontal: 8 }]}
            >
              {t('addDua.chooseMethod')}
            </Text>

            <View style={tw`mt-4`}>
              <AddDuaOptionRow
                type='upload'
                title={t('addDua.uploadTitle')}
                description={t('addDua.uploadDesc')}
                onPress={() => setSelectedMethod('upload')}
              />
              <AddDuaOptionRow
                type='ai'
                title={t('addDua.aiTitle')}
                description={t('addDua.aiDesc')}
                onPress={() => setSelectedMethod('ai')}
              />
              <AddDuaOptionRow
                type='manual'
                title={t('addDua.manualTitle')}
                description={t('addDua.manualDesc')}
                onPress={() => setSelectedMethod('manual')}
              />
            </View>
          </View>
        ) : (
          /* Manual Form (or future upload/AI screens) */
          <View style={tw`px-6 pt-6`}>
            <View style={tw`flex-row items-center justify-between mb-6`}>
              <Pressable
                onPress={goBack}
                style={({ pressed }) => [tw`flex-row items-center`, { opacity: pressed ? 0.7 : 1 }]}
              >
                <Text style={tw`text-2xl mr-2 ${c.text}`}>‹</Text>
                <Text style={tw`font-semibold ${c.text}`}>{t('common.back')}</Text>
              </Pressable>
              <Pressable onPress={() => router.back()} style={tw`p-2`}>
                <Text style={tw`text-xl ${c.text}`}>✕</Text>
              </Pressable>
            </View>

            {selectedMethod === 'upload' ? (
              // Image and AI hand a draft to the manual form (applyDraft), which then runs the same checks (the
              // duplicate check included) and saves
              <ImageDuaStep language={language} onDraft={(draft) => applyDraft(draft, 'image')} />
            ) : selectedMethod === 'ai' ? (
              <AiDuaStep
                language={language}
                prompt={aiPrompt}
                onPromptChange={setAiPrompt}
                onDraft={(draft) => applyDraft(draft, 'ai')}
              />
            ) : (
              <>
                {editing ? (
                  <Text style={tw`text-lg font-bold ${c.text} mb-4`}>{t('editDua.title')}</Text>
                ) : (
                  <View style={tw`mb-5`}>
                    <Dropdown
                      label={t('addDua.modeLabel')}
                      value={duaMode}
                      onChange={setDuaMode}
                      options={[
                        { value: 'existing', label: t('addDua.modeExisting') },
                        { value: 'new', label: t('addDua.modeNew') },
                      ]}
                    />
                  </View>
                )}

                {duaMode === 'existing' ? (
                  <ExistingDuaPicker selectedIds={existingDuaIds} onToggle={toggleExistingDua} />
                ) : (
                  <>
                    {draftOrigin && <AutofillBanner origin={draftOrigin} />}

                    <FormField label={t('addDua.titleLabel')} autofilled={autofilled.has('title')}>
                      <FormInput
                        placeholder={t('addDua.titlePlaceholder')}
                        value={title}
                        onChangeText={editField('title', setTitle)}
                      />
                    </FormField>

                    <FormField label={t('addDua.arabicLabel')} autofilled={autofilled.has('arabicText')}>
                      <FormInput
                        arabic
                        placeholder={t('addDua.arabicPlaceholder')}
                        value={arabicText}
                        onChangeText={editField('arabicText', setArabicText)}
                        multiline
                        numberOfLines={4}
                      />
                    </FormField>

                    <FormField label={t('addDua.transliterationLabel')} autofilled={autofilled.has('transliteration')}>
                      <FormInput
                        placeholder={t('addDua.transliterationPlaceholder')}
                        value={transliteration}
                        onChangeText={editField('transliteration', setTransliteration)}
                        multiline
                        numberOfLines={3}
                      />
                    </FormField>

                    {/* Translation (saved in the language chosen in Settings) */}
                    <FormField label={t('addDua.translationLabel')} autofilled={autofilled.has('translation')}>
                      <FormInput
                        placeholder={
                          otherTranslation?.text
                            ? t('addDua.translationOther', { language: getLanguage(otherTranslation.language).nativeName, text: otherTranslation.text })
                            : t('addDua.translationPlaceholder')
                        }
                        value={translation}
                        onChangeText={editField('translation', setTranslation)}
                        multiline
                        numberOfLines={4}
                      />
                    </FormField>
                  </>
                )}

                {/* A dua being edited stays in the collections it is in (the Save to collection sheet changes those) */}
                {!editing && <CollectionField choice={collections} last={duaMode === 'existing'} />}

                {duaMode === 'new' && (
                  <>
                    {/* Tags (1 to 5): the words people search by, e.g. forgiveness, istighfar */}
                    <FormField label={t('addDua.tagsLabel')} autofilled={autofilled.has('tags')}>
                      <TagsInput tags={tags} onChange={changeTags} />
                    </FormField>

                    {/* Source (optional) */}
                    <FormField label={t('addDua.source')} autofilled={autofilled.has('source')}>
                      <View style={tw`flex-row flex-wrap gap-2`}>
                        {(Object.keys(SOURCE_LABELS) as DuaSource[]).map((value) => (
                          <Pressable
                            key={value}
                            onPress={() => toggleSource(value)}
                            style={({ pressed }) => [
                              tw`px-4 py-2 rounded-full border ${c.border} ${source === value ? 'bg-dark-emerald' : c.inputBg}`,
                              { opacity: pressed ? 0.8 : 1 },
                            ]}
                          >
                            <Text
                              style={tw`text-sm font-semibold ${source === value ? 'text-light-grayish-text' : c.text}`}
                            >
                              {SOURCE_LABELS[value]}
                            </Text>
                          </Pressable>
                        ))}
                      </View>
                    </FormField>

                    {/* Reference (optional) - placeholder follows the selected source. Locked like the source when it
                        came from the image or the AI: tapping it asks first */}
                    <FormField label={t('addDua.reference')} autofilled={autofilled.has('reference')}>
                      <Pressable
                        disabled={!sourceLocked}
                        onPress={() => confirmSourceChange(() => setTimeout(() => referenceInput.current?.focus(), 80))}
                      >
                        <View pointerEvents={sourceLocked ? 'none' : 'auto'}>
                          <FormInput
                            inputRef={referenceInput}
                            placeholder={source ? REFERENCE_PLACEHOLDERS[source] : t('addDua.chooseSource')}
                            value={reference}
                            onChangeText={editField('reference', setReference)}
                            editable={source !== null && !sourceLocked}
                          />
                        </View>
                      </Pressable>
                    </FormField>

                    {/* Notes (optional): background or context, saved as the dua's note */}
                    <FormField label={t('addDua.notesLabel')} autofilled={autofilled.has('info')} last>
                      <FormInput
                        placeholder={t('addDua.notesPlaceholder')}
                        value={info}
                        onChangeText={editField('info', setInfo)}
                        multiline
                        numberOfLines={3}
                      />
                    </FormField>
                  </>
                )}

                {/* Action Buttons */}
                <View style={tw`flex-row gap-3 mb-4`}>
                  <Pressable
                    onPress={() => router.back()}
                    style={({ pressed }) => [
                      tw`flex-1 px-4 py-3 rounded-lg border ${c.inputBg} ${c.border}`,
                      { opacity: pressed ? 0.8 : 1 },
                    ]}
                  >
                    <Text style={tw`text-center font-semibold ${c.text}`}>{t('common.cancel')}</Text>
                  </Pressable>

                  <Pressable
                    onPress={editing ? handleEditDua : duaMode === 'existing' ? handleAddExistingDuas : handleAddNewDua}
                    style={({ pressed }) => [
                      tw`flex-1 px-4 py-3 rounded-lg bg-dark-emerald`,
                      { opacity: pressed ? 0.8 : 1 },
                    ]}
                  >
                    <Text style={tw`text-center font-semibold text-light-grayish-text`}>
                      {editing ? t('editDua.submit') : duaMode === 'existing' ? t('addDua.submitExisting') : t('addDua.submit')}
                    </Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        )}
      </ScrollView>
      </Animated.View>
      </KeyboardAvoidingView>

      {duplicateGuard.modal}
    </View>
  )
}
