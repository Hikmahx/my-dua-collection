import { ShareCard } from '@/components/share/share-card'
import { ShareCardStep } from '@/components/share/share-card-step'
import { ShareActionsRow } from '@/components/share/share-actions-row'
import { SharePickerStep } from '@/components/share/share-picker-step'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { CARD_BASE_WIDTH, REQUIRE_SIGN_IN_TO_SHARE, type CardOptions } from '@/constants/share-config'
import { AFTER_MODAL_CLOSE_MS } from '@/constants/ui'
import type { ShareTarget } from '@/data'
import { useProfile } from '@/hooks/use-profile'
import { useShareCard, type CardSource } from '@/hooks/use-share-card'
import { useShareColors } from '@/hooks/use-share-colors'
import { useSharePicker } from '@/hooks/use-share-picker'
import tw from '@/lib/tailwind'
import { useRouter } from 'expo-router'
import { useEffect, useState } from 'react'
import { useWindowDimensions, View } from 'react-native'

interface ShareSheetProps {
  visible: boolean
  onClose: () => void
  /** What is shared: the card is drawn from it. */
  source: CardSource
  /** What the kindred receive. */
  target: { type: ShareTarget; id: string }
  /** False when it cannot be sent to kindred (a built-in dua, a pre-made collection): the sheet is then only the row of actions and apps. */
  kindredAllowed: boolean
  /** Which of the card's optional parts exist (a collection has none, so its card editor only has styles). */
  available: Record<keyof CardOptions, boolean>
}

/**
 * The share sheet of a dua and of a collection (laid out like Instagram's share sheet). The first screen picks
 * who to send it to (your kindred, a group, or someone by their user code; only for what the user made) and has
 * the row of actions and apps: Save image, Copy text, Card, WhatsApp, Instagram, Facebook, X, Telegram, Messenger and More. Everything that is
 * sent as a picture uses the card, which the second screen ("Card") lets the person restyle. The card that is
 * photographed is drawn off screen at a fixed size, so the picture looks the same on every phone.
 */
export function ShareSheet({ visible, onClose, source, target, kindredAllowed, available }: ShareSheetProps) {
  const c = useShareColors()
  const { height } = useWindowDimensions()
  const router = useRouter()
  const profile = useProfile()
  const card = useShareCard(source)
  const picker = useSharePicker(target)
  const [step, setStep] = useState<'share' | 'card'>('share')
  const { reset } = picker

  // opening the sheet again starts from the first screen with nobody picked
  useEffect(() => {
    if (!visible) {
      setStep('share')
      reset()
    }
  }, [visible, reset])

  // the sign-in screen opens once the sheet has finished closing (two native modals cannot overlap on iOS)
  const signIn = () => {
    onClose()
    setTimeout(() => router.push('/profile'), AFTER_MODAL_CLOSE_MS)
  }

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      backgroundColor={c.sheetBg}
      handleColor={c.handle}
      // what cannot go to kindred has only the row of actions, so its first screen fits the content; the card editor needs the tall sheet
      height={kindredAllowed || step === 'card' ? Math.round(height * 0.78) : undefined}
      behind={
        <View pointerEvents='none' style={{ position: 'absolute', top: 0, left: -(CARD_BASE_WIDTH + 200), width: CARD_BASE_WIDTH }}>
          <ShareCard content={card.content} theme={card.theme} width={CARD_BASE_WIDTH} viewRef={card.cardRef} onSize={card.onCardSize} />
        </View>
      }
    >
      {step === 'share' && !kindredAllowed ? (
        <View style={tw`pt-[4px] pb-[16px]`}>
          <ShareActionsRow card={card} onOpenCard={() => setStep('card')} />
        </View>
      ) : step === 'share' ? (
        <SharePickerStep
          picker={picker}
          card={card}
          canSendToKindred={!REQUIRE_SIGN_IN_TO_SHARE || profile.isSignedIn}
          onOpenCard={() => setStep('card')}
          onSignIn={signIn}
          onSent={onClose}
        />
      ) : (
        <ShareCardStep card={card} available={available} onBack={() => setStep('share')} />
      )}
    </BottomSheet>
  )
}
