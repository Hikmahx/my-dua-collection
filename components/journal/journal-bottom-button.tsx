import { ButtonLabel } from '@/components/ui/button-label'
import { useJournalColors } from '@/hooks/use-journal-colors'
import tw from '@/lib/tailwind'
import { Feather } from '@expo/vector-icons'
import type { ReactNode } from 'react'
import { Pressable, View } from 'react-native'

interface JournalBottomButtonProps {
  label: string
  onPress: () => void
  disabled?: boolean
  /** Shown above the button (e.g. "You can have up to 10 lists"). */
  note?: ReactNode
}

/** The wide "+ Add dua" / "+ New list" button fixed at the bottom of the Dua journal screens. */
export function JournalBottomButton({ label, onPress, disabled = false, note }: JournalBottomButtonProps) {
  const c = useJournalColors()
  return (
    <View style={[tw`px-[16px] pt-[12px] pb-[12px]`, { backgroundColor: c.barBg, borderTopWidth: 1, borderTopColor: c.barBorder }]}>
      {note}
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole='button'
        accessibilityLabel={label}
        accessibilityState={{ disabled }}
        style={({ pressed }) => [
          tw`h-[48px] rounded-full flex-row items-center justify-center`,
          { backgroundColor: c.buttonBg, opacity: disabled ? 0.4 : pressed ? 0.85 : 1 },
        ]}
      >
        <Feather name='plus' size={18} color={c.buttonText} />
        <ButtonLabel style={[tw`font-nunito-semibold ml-[8px]`, { color: c.buttonText }]}>{label}</ButtonLabel>
      </Pressable>
    </View>
  )
}
