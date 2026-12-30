import { ConfirmModal } from '@/components/ui/confirm-modal'
import { useT } from '@/hooks/use-t'
import { getSignInProviders } from '@/constants/auth-config'
import type { AuthProvider } from '@/data/types'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { SignInCancelled } from '@/lib/auth'
import tw from '@/lib/tailwind'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useState } from 'react'
import { ActivityIndicator, Platform, Pressable, Text, View } from 'react-native'

interface SignInOptionsProps {
  /** Resolves when the user is signed in. */
  onSignIn: (provider: AuthProvider, confirmReplace: () => Promise<boolean>) => Promise<void>
  /** Called once the user is signed in (e.g. to close a dialog). */
  onSignedIn?: () => void
}

/** "Continue with Apple" (iOS only), "Continue with Google" and "Continue with Facebook". */
export function SignInOptions({ onSignIn, onSignedIn }: SignInOptionsProps) {
  const c = useSettingsColors()
  const [busy, setBusy] = useState<AuthProvider | null>(null)
  const [error, setError] = useState<string | null>(null)
  const t = useT()
  // set while asking whether another account's duas may be removed
  const [answer, setAnswer] = useState<((replace: boolean) => void) | null>(null)

  const confirmReplace = () => new Promise<boolean>((resolve) => setAnswer(() => resolve))
  const reply = (replace: boolean) => {
    answer?.(replace)
    setAnswer(null)
  }

  const signIn = async (provider: AuthProvider) => {
    setBusy(provider)
    setError(null)
    try {
      await onSignIn(provider, confirmReplace)
      onSignedIn?.()
    } catch (failure) {
      if (!(failure instanceof SignInCancelled)) setError(t('signIn.failed'))
    } finally {
      setBusy(null)
    }
  }

  return (
    <View>
      {getSignInProviders(Platform.OS).map(({ id, label, icon }) => (
        <Pressable
          key={id}
          onPress={() => signIn(id)}
          disabled={busy !== null}
          accessibilityRole='button'
          accessibilityLabel={t('signIn.continueWith', { provider: label })}
          style={({ pressed }) => [
            tw`flex-row items-center justify-center h-[48px] rounded-xl mb-3`,
            {
              backgroundColor: c.field,
              borderWidth: 1,
              borderColor: c.fieldBorder,
              opacity: busy !== null && busy !== id ? 0.5 : pressed ? 0.8 : 1,
            },
          ]}
        >
          {busy === id ? (
            <ActivityIndicator color={c.accent} />
          ) : (
            <MaterialCommunityIcons name={icon} size={20} color={c.accent} style={tw`mr-[10px]`} />
          )}
          <Text style={[tw`font-nunito-semibold text-[14px]`, { color: c.title }]}>{t('signIn.continueWith', { provider: label })}</Text>
        </Pressable>
      ))}
      {!!error && <Text style={[tw`font-nunito text-[12px] text-center mb-2`, { color: c.danger }]}>{error}</Text>}
      <ConfirmModal
        visible={!!answer}
        title={t('signIn.otherDataTitle')}
        message={t('signIn.otherDataMessage')}
        confirmLabel={t('signIn.otherDataConfirm')}
        onConfirm={() => reply(true)}
        onCancel={() => reply(false)}
      />
    </View>
  )
}
