import {
  BEARD_PARTS,
  BODY_PARTS,
  UNDERCAP_PARTS,
  CAP_PARTS,
  HIJAB_GRADIENT_FACTORS,
  HIJAB_PARTS,
  MOUSTACHE_PARTS,
  NIQAB_PARTS,
  type AvatarPart,
} from '@/components/avatar/avatar-parts'
import type { AvatarConfig } from '@/constants/avatar-config'
import { scaleColor } from '@/lib/color'
import { useId } from 'react'
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg'

const ART_WIDTH = 66
const ART_HEIGHT = 58

interface AvatarProps {
  config: AvatarConfig
  /** Width in px. The height follows the artwork (66 x 58). */
  size?: number
}

/**
 * The avatar bust, in the colors from `config`: skin tone, shirt, and a cap (male, with an optional beard and
 * moustache) or a hijab (female). Draw it inside a round, clipped container to get the profile picture.
 */
export function Avatar({ config, size = 66 }: AvatarProps) {
  const id = useId()
  const gradientId = `hijab-${id}`
  const fadeId = `beard-${id}`
  const colors = { skin: config.skin, hair: config.hair, shirt: config.shirt, cap: config.cap, hijab: config.hijab }
  const beard = config.beard && config.beard !== 'none' ? config.beard : null
  const female = [
    ...HIJAB_PARTS,
    ...(config.undercap && !config.niqab ? UNDERCAP_PARTS : []),
    ...(config.niqab ? NIQAB_PARTS : []),
  ]
  const male = [...CAP_PARTS, ...(beard ? BEARD_PARTS[beard] : []), ...(config.moustache ? MOUSTACHE_PARTS : [])]
  const parts: AvatarPart[] = [...BODY_PARTS, ...(config.gender === 'female' ? female : male)]

  const fillOf = (part: AvatarPart) => {
    if (part.fade) return `url(#${fadeId})`
    if (part.gradient) return `url(#${gradientId})`
    return scaleColor(colors[part.role], part.factor ?? 1)
  }

  return (
    <Svg width={size} height={(size * ART_HEIGHT) / ART_WIDTH} viewBox={`0 0 ${ART_WIDTH} ${ART_HEIGHT}`}>
      <Defs>
        <LinearGradient id={gradientId} x1={33.5496} y1={44.6878} x2={33.5496} y2={5.08862} gradientUnits='userSpaceOnUse'>
          {HIJAB_GRADIENT_FACTORS.map((factor, index) => (
            <Stop
              key={factor}
              offset={index === 0 ? 0.017 : index === 1 ? 0.533 : 1}
              stopColor={scaleColor(config.hijab, factor)}
            />
          ))}
        </LinearGradient>
        <LinearGradient id={fadeId} x1={0} y1={18} x2={0} y2={34} gradientUnits='userSpaceOnUse'>
          <Stop offset={0} stopColor={config.hair} stopOpacity={0} />
          <Stop offset={0.45} stopColor={config.hair} stopOpacity={0.2} />
          <Stop offset={1} stopColor={config.hair} />
        </LinearGradient>
      </Defs>
      {parts.map((part, index) => (
        <Path key={index} d={part.d} fill={fillOf(part)} fillOpacity={part.opacity ?? 1} />
      ))}
    </Svg>
  )
}
