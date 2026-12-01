import type { useNewCollectionInput } from '@/hooks/use-new-collection-input'
import type { ReactNode } from 'react'
import { Pressable, Text, TextInput, View, type PressableProps, type StyleProp, type TextStyle, type ViewStyle } from 'react-native'

interface NewCollectionButton {
  label: string
  icon: ReactNode
  style?: PressableProps['style']
}

interface NewCollectionInputProps {
  /** The state from `useNewCollectionInput` (or `useCollectionChoice().newCollection`). */
  input: ReturnType<typeof useNewCollectionInput>
  placeholder: string
  placeholderTextColor: string
  inputStyle: StyleProp<TextStyle>
  errorStyle: StyleProp<TextStyle>
  containerStyle?: StyleProp<ViewStyle>
  rowStyle?: StyleProp<ViewStyle>
  /** The tick that creates the collection. */
  submit: NewCollectionButton
  /** The cross that closes the input. */
  cancel: NewCollectionButton
}

/**
 * The "new collection name" field: the input, a tick and a cross, and the error under them. The add-dua form and the
 * "Save to collection" sheet both show it with their own look; what it does comes from `useNewCollectionInput`.
 */
export function NewCollectionInput({
  input,
  placeholder,
  placeholderTextColor,
  inputStyle,
  errorStyle,
  containerStyle,
  rowStyle,
  submit,
  cancel,
}: NewCollectionInputProps) {
  return (
    <View style={containerStyle}>
      <View style={rowStyle}>
        <TextInput
          autoFocus
          value={input.name}
          onChangeText={input.changeName}
          maxLength={input.maxLength}
          placeholder={placeholder}
          placeholderTextColor={placeholderTextColor}
          returnKeyType='done'
          onSubmitEditing={input.submit}
          accessibilityLabel={placeholder}
          style={inputStyle}
        />
        <Pressable onPress={input.submit} hitSlop={8} accessibilityRole='button' accessibilityLabel={submit.label} style={submit.style}>
          {submit.icon}
        </Pressable>
        <Pressable onPress={input.close} hitSlop={8} accessibilityRole='button' accessibilityLabel={cancel.label} style={cancel.style}>
          {cancel.icon}
        </Pressable>
      </View>
      {!!input.error && <Text style={errorStyle}>{input.error}</Text>}
    </View>
  )
}
