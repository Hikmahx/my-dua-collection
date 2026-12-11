import { themeColors } from '@/constants/theme-colors'
import tw from '@/lib/tailwind'
import { ButtonLabel } from '@/components/ui/button-label'
import { ActivityIndicator, Pressable, type StyleProp, type ViewStyle } from 'react-native'

interface GoldButtonProps {
  label: string
  onPress: () => void
  disabled?: boolean
  /** A job is running: a small spinner replaces the label (the label stays for screen readers) and the button cannot be pressed. */
  loading?: boolean
  style?: StyleProp<ViewStyle>
}

/** The gold pill button used for the main action of a dialog. */
export function GoldButton({ label, onPress, disabled = false, loading = false, style }: GoldButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole='button'
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={({ pressed }) => [
        tw`h-[44px] rounded-full items-center justify-center bg-bright-gold`,
        { opacity: disabled ? 0.4 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator size='small' color={themeColors.darkText} /> : <ButtonLabel style={tw`font-nunito-bold text-dark-text`}>{label}</ButtonLabel>}
    </Pressable>
  )
}
