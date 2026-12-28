import { FormInput } from '@/components/add-dua/form-field'
import { MAX_DUA_TAG_LENGTH, MAX_DUA_TAG_WORDS, MAX_DUA_TAGS } from '@/constants/dua-config'
import { useAddDuaColors } from '@/hooks/use-add-dua-colors'
import { useT } from '@/hooks/use-t'
import { addTags, isTagTooLong } from '@/lib/dua-utils'
import tw from '@/lib/tailwind'
import { Controller, useForm } from 'react-hook-form'
import { Pressable, Text, View } from 'react-native'

/**
 * The tags of a dua in the add / edit form: the tags so far as chips (tap one to remove it) and a box to type the
 * next. A comma, return, or leaving the box adds what was typed. A tag that is too long (words or characters) shows
 * an error and stays in the box until it is shortened. It stops taking tags at MAX_DUA_TAGS.
 */
export function TagsInput({ tags, onChange }: { tags: string[]; onChange: (tags: string[]) => void }) {
  const c = useAddDuaColors()
  const t = useT()
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ mode: 'onChange', defaultValues: { tag: '' } })

  // only runs when what is in the box passes the rule below
  const commit = handleSubmit(({ tag }) => {
    const next = addTags(tags, tag)
    if (next.length !== tags.length) onChange(next)
    reset()
  })

  return (
    <View>
      {tags.length > 0 && (
        <View style={tw`flex-row flex-wrap gap-2 mb-2`}>
          {tags.map((tag) => (
            <Pressable
              key={tag}
              onPress={() => onChange(tags.filter((other) => other !== tag))}
              accessibilityRole="button"
              accessibilityLabel={t('addDua.tagRemoveA11y', { tag })}
              style={({ pressed }) => [
                tw`flex-row items-center px-3 py-1.5 rounded-full border ${c.border} ${c.inputBg}`,
                { opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Text style={tw`text-sm ${c.text}`}>{tag}</Text>
              <Text style={tw`ml-2 text-sm ${c.muted}`}>x</Text>
            </Pressable>
          ))}
        </View>
      )}

      {tags.length < MAX_DUA_TAGS && (
        <Controller
          control={control}
          name="tag"
          rules={{
            validate: (text) =>
              !text.split(/[,\u060C\n]/).some(isTagTooLong) ||
              t('addDua.tagTooLong', { words: MAX_DUA_TAG_WORDS, characters: MAX_DUA_TAG_LENGTH }),
          }}
          render={({ field }) => (
            <FormInput
              placeholder={t('addDua.tagsPlaceholder')}
              value={field.value}
              onChangeText={(text) => {
                field.onChange(text)
                if (/[,\u060C]/.test(text)) commit()
              }}
              onSubmitEditing={() => commit()}
              onBlur={() => commit()}
              submitBehavior="submit"
              returnKeyType="done"
              autoCapitalize="none"
              autoCorrect={false}
            />
          )}
        />
      )}
      {errors.tag && <Text style={tw`mt-2 text-xs text-red-500`}>{errors.tag.message}</Text>}

      <Text style={tw`mt-2 text-xs ${c.muted}`}>
        {t('addDua.tagsCount', { count: tags.length, max: MAX_DUA_TAGS })}. {t('addDua.tagsHint')}
      </Text>
    </View>
  )
}
