import { themeColors } from '@/constants/theme-colors'
import { useColorScheme } from '@/hooks/use-color-scheme'
import React, { useId } from 'react'
import { ClipPath, Defs, Ellipse, G, Path, Rect, Svg, SvgProps } from 'react-native-svg'

const { brightGold } = themeColors

// Original artwork canvas is 315 x 150.
const ART_WIDTH = 315
const ART_HEIGHT = 150

interface BannerBackgroundProps extends SvgProps {
  cardWidth: number
  cardHeight: number
  /** False when something else takes the mosque's place (the icon of a special occasion). */
  showMosque?: boolean
}

/**
 * Decorative SVG only (dots + mosque). No background – transparent.
 * Card gradient is applied by the parent (featured banner).
 *
 * The artwork is drawn at a fixed 1:1 scale, so it never grows or shrinks with the
 * card height. The mosque stays pinned bottom-right and the dots are spread across
 * the whole width.
 */
export function BannerBackground({ cardWidth, cardHeight, showMosque = true, ...props }: BannerBackgroundProps) {
  const isDark = useColorScheme() === 'dark'
  const mosqueOpacity = isDark ? 0.22 : 0.4

  // Unique ids so the clip paths can never clash with another SVG on screen
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const bannerClipId = `bannerClip${uid}`
  const mosqueClipId = `mosqueClip${uid}`

  const mosqueShiftX = cardWidth - ART_WIDTH // keeps the mosque pinned to the right edge
  const shiftY = Math.max(0, cardHeight - ART_HEIGHT) // keeps the bottom artwork pinned to the bottom edge
  const dotX = (x: number) => (x / ART_WIDTH) * cardWidth // spreads dots across the width

  return (
    <Svg
      width={cardWidth}
      height={cardHeight}
      viewBox={`0 0 ${cardWidth} ${cardHeight}`}
      fill="none"
      {...props}
    >
      <Defs>
        <ClipPath id={bannerClipId}>
          <Rect width={cardWidth} height={cardHeight} />
        </ClipPath>
        <ClipPath id={mosqueClipId}>
          <Rect width="150" height="150" fill="white" x="219" y="10" />
        </ClipPath>
      </Defs>

      <G clipPath={`url(#${bannerClipId})`}>
        <G>
          <Ellipse opacity="0.2" cx={260 + mosqueShiftX} cy="-13.6305" rx="25" ry="25.6849" fill={brightGold} />
          <Ellipse opacity="0.2" cx="5" cy={152.808 + shiftY} rx="25" ry="25.6849" fill={brightGold} />
          <Ellipse opacity="0.2" cx={dotX(171)} cy="26.7121" rx="4" ry="4.10959" fill={brightGold} />
          <Ellipse opacity="0.2" cx={dotX(136)} cy={113.014 + shiftY} rx="4" ry="4.10959" fill={brightGold} />
          <Ellipse opacity="0.2" cx={dotX(113)} cy="16.4377" rx="4" ry="4.10959" fill={brightGold} />
          <Ellipse opacity="0.2" cx={dotX(179)} cy={134.589 + shiftY} rx="4" ry="4.10959" fill={brightGold} />
        </G>
        {showMosque && (
          <G transform={`translate(${mosqueShiftX} ${shiftY})`}>
            <G clipPath={`url(#${mosqueClipId})`}>
              <Path
                d="M365.914 88.7125C365.914 87.9382 365.492 87.2683 364.871 86.9023C367.419 84.5616 369 81.8544 369 77.9906C369 66.6016 355.117 64.3586 355.117 59.1198C355.117 64.3586 341.234 66.6016 341.234 77.9906C341.234 81.854 342.815 84.5612 345.363 86.902C344.742 87.268 344.32 87.9374 344.32 88.7125C344.32 89.8367 345.201 90.7463 346.31 90.8065V102.059C345.201 102.119 344.32 103.029 344.32 104.153C344.32 105.278 345.201 106.189 346.31 106.249V112.124H320.284V103.554H317.297V97.6539H317.049C322.315 92.5263 325.541 86.566 325.541 78.2455C325.541 54.7594 299.557 48.3901 294.759 38.516C295.601 38.7256 296.469 38.839 297.345 38.839C300.616 38.839 303.67 37.3828 305.726 34.8438C306.44 33.9589 307.01 32.9734 307.418 31.9141L307.482 31.7495L307.334 31.8457C305.605 32.966 303.597 33.5584 301.527 33.5584C299.099 33.5584 296.72 32.715 294.826 31.1837C291.229 28.2708 289.922 23.411 291.574 19.09L291.637 18.9258L291.49 19.0216C290.539 19.6383 289.694 20.4004 288.977 21.2865C287.166 23.5232 286.334 26.3309 286.636 29.1929C286.937 32.0549 288.336 34.6283 290.573 36.4388C291.438 37.1392 292.408 37.6894 293.435 38.0902C289.192 48.2114 262.459 54.4235 262.459 78.2451C262.459 86.5653 265.684 92.5259 270.95 97.6535H270.702V103.554H267.716V112.124H241.689V106.222C242.799 106.162 243.683 105.252 243.683 104.128C243.683 103.004 242.799 102.093 241.689 102.034V90.7803C242.799 90.7204 243.683 89.8105 243.683 88.6863C243.683 87.9124 243.26 87.2429 242.637 86.8773C245.184 84.5373 246.767 81.8302 246.767 77.9663C246.767 66.5773 232.882 64.3328 232.882 59.0936C232.882 64.3324 219 66.5773 219 77.9663C219 81.8306 220.583 84.5377 223.131 86.8773C222.508 87.2433 222.086 87.9124 222.086 88.6863C222.086 89.8101 222.969 90.7201 224.078 90.7803V102.034C222.969 102.094 222.086 103.004 222.086 104.128C222.086 105.251 222.969 106.162 224.078 106.222V112.124H224.066V151.074H241.36V136.057C241.36 129.824 250.291 125.739 250.291 125.739C250.291 125.739 259.222 129.823 259.222 136.057V151.074H281.477V129.636C281.477 120.896 294 115.17 294 115.17C294 115.17 306.523 120.896 306.523 129.636V151.074H328.778V136.057C328.778 129.824 337.709 125.739 337.709 125.739C337.709 125.739 346.64 129.823 346.64 136.057V151.074H363.934V112.124H363.923V106.249C365.032 106.189 365.914 105.278 365.914 104.153C365.914 103.029 365.032 102.119 363.923 102.059V90.8069C365.032 90.747 365.914 89.8367 365.914 88.7125Z"
                fill={brightGold}
                fillOpacity={mosqueOpacity}
              />
            </G>
          </G>
        )}
      </G>
    </Svg>
  )
}
