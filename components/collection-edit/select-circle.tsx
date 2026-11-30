import { useCollectionEditColors } from '@/hooks/use-collection-edit-colors'
import tw from '@/lib/tailwind'
import { Feather } from '@expo/vector-icons'
import { View } from 'react-native'

/** The round tick box at the end of a row while duas are being selected: empty, or filled with a tick. */
export function SelectCircle({ selected }: { selected: boolean }) {
  const c = useCollectionEditColors()

  return (
    <View
      style={[
        tw`w-[22px] h-[22px] rounded-full items-center justify-center border`,
        selected ? { backgroundColor: c.saveBg, borderColor: c.saveBg } : { borderColor: c.handle },
      ]}
    >
      {selected && <Feather name='check' size={14} color={c.saveText} />}
    </View>
  )
}
