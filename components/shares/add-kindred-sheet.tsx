import { AvatarCircle } from '@/components/avatar/avatar-circle'
import { GroupChips } from '@/components/share/group-chips'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { GoldButton } from '@/components/ui/gold-button'
import type { KindredGroup } from '@/data'
import { useKindred } from '@/hooks/use-kindred'
import { useKindredActions } from '@/hooks/use-kindred-actions'
import { useShareColors } from '@/hooks/use-share-colors'
import { useT } from '@/hooks/use-t'
import { useToast } from '@/hooks/use-toast'
import { shortName, type CodeProblem, type FoundUser } from '@/lib/kindred'
import tw from '@/lib/tailwind'
import { parseUserCodeInput, USER_CODE_INPUT_MAX_LENGTH, USER_CODE_TEXT_PARAMS } from '@/lib/user-code'
import type { TranslationKey } from '@/locales'
import { useEffect, useRef, useState } from 'react'
import { Text, TextInput, View } from 'react-native'

const PROBLEM_TEXT: Record<CodeProblem, TranslationKey> = {
  invalid: 'share.codeInvalid',
  self: 'share.codeSelf',
  notFound: 'share.codeNotFound',
  rateLimited: 'share.codeRateLimited',
  signedOut: 'share.codeSignedOut',
  failed: 'share.codeFailed',
}

type Step =
  | { name: 'enter'; loading: boolean; problem?: CodeProblem }
  | { name: 'found'; user: FoundUser; groups: KindredGroup[] }

const ENTER: Step = { name: 'enter', loading: false }

/**
 * Add by code, for Manage kindred: type the user code (`bg 7k3m` works), confirm who was found, pick groups
 * (optional) and save them as kindred. Someone who is already kindred is not added twice. It uses the same
 * lookup, with the same limit of lookups a minute, as the share sheet.
 */
export function AddKindredSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const c = useShareColors()
  const t = useT()
  const toast = useToast()
  const actions = useKindredActions()
  const { isKindred } = useKindred()
  const [code, setCode] = useState('')
  const [step, setStep] = useState<Step>(ENTER)
  // goes up when the sheet closes, so a late answer is ignored
  const lookup = useRef(0)

  useEffect(() => {
    if (!visible) {
      lookup.current += 1
      setCode('')
      setStep(ENTER)
    }
  }, [visible])

  const find = async () => {
    if (!parseUserCodeInput(code)) return setStep({ name: 'enter', loading: false, problem: 'invalid' })
    setStep({ name: 'enter', loading: true })
    const request = ++lookup.current
    const result = await actions.lookUpUserByCode(code)
    if (request !== lookup.current) return
    setStep(result.status === 'found' ? { name: 'found', user: result.user, groups: [] } : { name: 'enter', loading: false, problem: result.status })
  }

  const toggle = (group: KindredGroup) =>
    setStep((current) =>
      current.name !== 'found'
        ? current
        : { ...current, groups: current.groups.includes(group) ? current.groups.filter((item) => item !== group) : [...current.groups, group] },
    )

  const save = async () => {
    if (step.name !== 'found') return
    if (!(await actions.addKindred(step.user.id, step.groups))) return toast.error(t('kindred.saveFailed'))
    toast.success(t('kindred.added', { name: shortName(step.user) }))
    onClose()
  }

  const title = tw`font-nunito-bold text-[17px] text-center`
  const body = tw`font-nunito text-[13px] leading-[19px] text-center mt-[6px]`

  return (
    <BottomSheet visible={visible} onClose={onClose} backgroundColor={c.sheetBg} handleColor={c.handle}>
      <View style={tw`items-center px-[24px] pt-[8px] pb-[20px]`}>
        {step.name === 'enter' && (
          <>
            <Text style={[title, { color: c.text }]}>{t('kindred.add')}</Text>
            <Text style={[body, { color: c.muted }]}>{t('share.codeHint', USER_CODE_TEXT_PARAMS)}</Text>
            <TextInput
              value={code}
              onChangeText={setCode}
              autoCapitalize='characters'
              autoCorrect={false}
              maxLength={USER_CODE_INPUT_MAX_LENGTH}
              returnKeyType='go'
              onSubmitEditing={find}
              placeholder={t('share.searchCode', USER_CODE_TEXT_PARAMS)}
              placeholderTextColor={c.muted}
              accessibilityLabel={t('share.searchCode', USER_CODE_TEXT_PARAMS)}
              style={[tw`self-stretch h-[46px] rounded-[12px] border px-[14px] mt-[16px] font-nunito text-[15px]`, { backgroundColor: c.chipBg, borderColor: c.rowBorder, color: c.text }]}
            />
            {step.problem ? (
              <Text accessibilityLiveRegion='polite' style={[tw`font-nunito-semibold text-[13px] leading-[19px] text-center mt-[12px]`, { color: c.danger }]}>
                {t(PROBLEM_TEXT[step.problem], USER_CODE_TEXT_PARAMS)}
              </Text>
            ) : null}
            <View style={tw`self-stretch mt-[16px]`}>
              <GoldButton label={step.loading ? t('share.codeFinding') : t('share.codeFind')} onPress={find} disabled={step.loading || code.trim().length === 0} />
            </View>
            <Text style={[tw`font-nunito text-[12px] text-center mt-[10px]`, { color: c.muted }]}>{t('share.knownOnly')}</Text>
          </>
        )}

        {step.name === 'found' && (
          <>
            <AvatarCircle config={step.user.avatar} size={84} />
            <Text style={[title, tw`mt-[12px]`, { color: c.text }]}>{shortName(step.user)}</Text>
            {isKindred(step.user.id) ? (
              <>
                <Text style={[body, { color: c.muted }]}>{t('kindred.alreadyKindred', { name: shortName(step.user) })}</Text>
                <View style={tw`self-stretch mt-[18px]`}>
                  <GoldButton label={t('common.done')} onPress={onClose} />
                </View>
              </>
            ) : (
              <>
                <Text style={[body, { color: c.muted }]}>{t('kindred.addFoundBody')}</Text>
                <View style={tw`mt-[14px]`}>
                  <GroupChips selected={step.groups} onToggle={toggle} />
                </View>
                <View style={tw`self-stretch mt-[18px]`}>
                  <GoldButton label={t('kindred.addSave')} onPress={save} />
                </View>
              </>
            )}
            <Text onPress={() => setStep(ENTER)} style={[tw`font-nunito-semibold text-[13px] mt-[16px]`, { color: c.accent }]}>
              {t('common.cancel')}
            </Text>
          </>
        )}
      </View>
    </BottomSheet>
  )
}
