import { GoldButton } from '@/components/ui/gold-button'
import { useSettingsColors } from '@/hooks/use-settings-colors'
import { useT } from '@/hooks/use-t'
import tw from '@/lib/tailwind'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { Text, View } from 'react-native'

/** What the sharing screens show instead of their list when REQUIRE_SIGN_IN_TO_SHARE is on and nobody is signed in. */
export function SignInNotice() {
  const c = useSettingsColors()
  const t = useT()
  const router = useRouter()

  return (
    <View style={tw`flex-1 items-center justify-center px-[40px]`}>
      <MaterialCommunityIcons name='account-lock-outline' size={48} color={c.muted} />
      <Text style={[tw`font-nunito text-[14px] leading-[20px] text-center mt-[14px]`, { color: c.muted }]}>{t('sharing.signInRequired')}</Text>
      <GoldButton label={t('personal.signIn')} onPress={() => router.push('/profile')} style={tw`self-stretch mt-[18px]`} />
    </View>
  )
}
