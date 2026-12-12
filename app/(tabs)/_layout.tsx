import { useT } from '@/hooks/use-t'
import { Tabs } from 'expo-router'
import React from 'react'
import { useScreenInsets } from '@/hooks/use-screen-insets'
import { TAB_BAR, TAB_ICON_SIZE, TAB_LABEL_SIZE } from '@/constants/ui'
import { useResponsive } from '@/hooks/use-responsive'

import { HapticTab } from '@/components/haptic-tab'
import { Colors } from '@/constants/theme'
import { useColorScheme } from '@/hooks/use-color-scheme'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import tw from '@/lib/tailwind'

import ExploreIcon from '@/components/icons/explore-icon'
import FavoriteIcon from '@/components/icons/favorite-icon'
import SettingsIcon from '@/components/icons/settings-icon'
import TasbihIcon from '@/components/icons/tasbih-icon'

export default function TabLayout() {
  const colorScheme = useColorScheme()
  const colors = Colors[colorScheme ?? 'light']
  const insets = useScreenInsets()
  const { isXs } = useResponsive()
  const t = useT()

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,
        headerShown: false,
        tabBarButton: HapticTab,
        sceneStyle: { backgroundColor: colors.screenBackground },
        tabBarStyle: {
          backgroundColor: colors.tabBarBackground,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: 1,
          height: TAB_BAR.height + insets.bottom,
          paddingTop: TAB_BAR.paddingTop,
          // explicit, so the icons and labels sit above the system buttons (the bar's own default does not know our insets)
          paddingBottom: Math.max(insets.bottom - TAB_BAR.bottomTrim, 0),
          elevation: 0,
        },
        // font size follows the user's accessibility font setting automatically
        tabBarLabelStyle: [tw`font-nunito`, { fontSize: isXs ? TAB_LABEL_SIZE.xs : TAB_LABEL_SIZE.other, marginHorizontal: 0 }],
      }}
    >
      <Tabs.Screen
        name='index'
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({ focused, color }) => (
            <MaterialCommunityIcons
              name={focused ? 'home' : 'home-outline'}
              size={TAB_ICON_SIZE.standard}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name='explore'
        options={{
          title: t('tabs.explore'),
          tabBarHideOnKeyboard: true, // the Dua journal has text boxes the keyboard must not push the tab bar over
          tabBarIcon: ({ focused, color }) => (
            <ExploreIcon color={color} size={TAB_ICON_SIZE.explore} />
          ),
        }}
      />

      <Tabs.Screen
        name='tasbih'
        options={{
          title: t('tabs.tasbih'),
          tabBarIcon: ({ focused, color }) => (
            <TasbihIcon color={color} size={TAB_ICON_SIZE.standard} />
          ),
        }}
      />

      <Tabs.Screen
        name='favorites'
        options={{
          title: t('tabs.favorites'),
          tabBarIcon: ({ focused, color }) => (
            <FavoriteIcon color={color} size={TAB_ICON_SIZE.favorite} filled={focused} />
          ),
        }}
      />

      <Tabs.Screen
        name='settings'
        options={{
          title: t('tabs.settings'),
          tabBarIcon: ({ focused, color }) => (
            <SettingsIcon color={color} size={TAB_ICON_SIZE.standard} />
          ),
        }}
      />
    </Tabs>
  )
}
