import { useT } from '@/hooks/use-t'
import { GoldButton } from '@/components/ui/gold-button'
import { themeColors } from '@/constants/theme-colors'
import tw from '@/lib/tailwind'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { ButtonLabel } from '@/components/ui/button-label'
import { Pressable, View } from 'react-native'

interface DialogButtonsProps {
  cancelLabel?: string
  confirmLabel: string
  onCancel: () => void
  onConfirm: () => void
  confirmDisabled?: boolean
  /** The confirm action is running: its button shows a spinner (see GoldButton). */
  confirmLoading?: boolean
  /** Always use the dark look (for dialogs drawn on a black backdrop). */
  forceDark?: boolean
}

/** Cancel (outlined) + confirm (gold) buttons shared by every dialog. */
export function DialogButtons({
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  confirmDisabled = false,
  confirmLoading = false,
  forceDark = false,
}: DialogButtonsProps) {
  const isDark = useColorScheme() === 'dark' || forceDark
  const t = useT()

  return (
    <View style={tw`flex-row`}>
      <Pressable
        onPress={onCancel}
        accessibilityRole='button'
        style={({ pressed }) => [
          tw`flex-1 h-[44px] rounded-full items-center justify-center border mr-[10px]`,
          { borderColor: isDark ? themeColors.darkGrayishBorder : themeColors.veryLightGrayishBorder, opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <ButtonLabel style={tw`font-nunito-semibold ${isDark ? 'text-white' : 'text-dark-text'}`}>
          {cancelLabel ?? t('common.cancel')}
        </ButtonLabel>
      </Pressable>
      <GoldButton
        label={confirmLabel}
        onPress={onConfirm}
        disabled={confirmDisabled}
        loading={confirmLoading}
        style={tw`flex-1`}
      />
    </View>
  )
}
