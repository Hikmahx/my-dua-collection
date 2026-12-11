import tw from '@/lib/tailwind'
import { Text, type TextStyle, type StyleProp } from 'react-native'

interface ButtonLabelProps {
  children: string
  /** Font family / weight and colour, e.g. tw`font-nunito-bold text-dark-text`. */
  style?: StyleProp<TextStyle>
}

/**
 * The text inside a button: one line that shrinks a little (to 75%) before it would be cut, so a long label (a
 * translation, a small screen) still fits. The size is 14, the one every button of the app uses.
 */
export function ButtonLabel({ children, style }: ButtonLabelProps) {
  return (
    <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={[tw`text-[14px] px-[8px]`, style]}>
      {children}
    </Text>
  )
}
