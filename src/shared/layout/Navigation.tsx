import { TabTrigger } from 'expo-router/ui';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import type { LayoutMode } from '@/shared/device';

import { navigationItems } from './navigationItems';
import { NavigationLink } from './NavigationLink';
import { NavigationString } from './NavigationString';
import { useLayoutTranslation } from './strings';
import { useCurrentItemIndex } from './useCurrentItemIndex';

interface NavigationProps {
  layoutMode: LayoutMode;
}

/** The links to all screens, next to each other on a phone and below each other in the rail. */
export function Navigation({ layoutMode }: NavigationProps) {
  const t = useLayoutTranslation();
  const currentIndex = useCurrentItemIndex();
  return (
    <View role="navigation" aria-label={t('mainNavigation')} style={navigationStyles[layoutMode]}>
      <NavigationString layoutMode={layoutMode} currentIndex={currentIndex} />
      {navigationItems.map(({ name, icon }) => (
        <TabTrigger key={name} name={name} asChild>
          <NavigationLink label={t(name)} icon={icon} />
        </TabTrigger>
      ))}
    </View>
  );
}

const RAIL_ITEM_HEIGHT = 76;

const navigationStyles = StyleSheet.create<Record<LayoutMode, ViewStyle>>({
  tabs: { flex: 1, flexDirection: 'row' },
  sidebar: { height: RAIL_ITEM_HEIGHT * navigationItems.length },
});
