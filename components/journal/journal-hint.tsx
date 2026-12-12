import { useJournalColors } from '@/hooks/use-journal-colors'
import tw from '@/lib/tailwind'
import { Text } from 'react-native'

/** The small line above the rows while reordering or selecting ("Tap the duas you want to delete"). */
export function JournalHint({ text }: { text: string }) {
  const c = useJournalColors()
  return <Text style={[tw`font-nunito text-[11px] leading-[14px] mx-[16px] mt-[12px]`, { color: c.muted }]}>{text}</Text>
}
