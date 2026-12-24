import { TabTrigger } from 'expo-router/ui';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import type { LayoutMode } from '@/shared/device';

import { navigationItems } from './navigationItems';
import { NavigationLink } from './NavigationLink';
import { useLayoutTranslation } from './strings';

interface NavigationLinksProps {
  layoutMode: LayoutMode;
  style?: StyleProp<ViewStyle>;
}

export function NavigationLinks({ layoutMode, style }: NavigationLinksProps) {
  const t = useLayoutTranslation();
  return (
    <View role="navigation" aria-label={t('mainNavigation')} style={style}>
      {navigationItems.map(({ name, icon }) => (
        <TabTrigger key={name} name={name} asChild>
          <NavigationLink label={t(name)} icon={icon} layoutMode={layoutMode} />
        </TabTrigger>
      ))}
    </View>
  );
}
