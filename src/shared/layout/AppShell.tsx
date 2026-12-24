import {
  defaultTabsSlotRender,
  TabSlot,
  useTabsWithTriggers,
  type TabsSlotRenderOptions,
} from 'expo-router/ui';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLayoutMode } from '@/shared/device';
import { MotionScope } from '@/shared/motion';
import { Stage } from '@/shared/stage';
import { ScreenInsetProvider } from '@/shared/ui';

import { navigationItems } from './navigationItems';
import { Rail } from './Rail';
import { TabBar, useTabBarInset } from './TabBar';
import { TopBar } from './TopBar';

const triggers = navigationItems.map(({ name, href }) => ({
  type: 'internal' as const,
  name,
  href,
}));

type TabDescriptor = Parameters<typeof defaultTabsSlotRender>[0];

/** Screens stay mounted behind the current one; their motion stops until they return. */
function renderScreen(descriptor: TabDescriptor, options: TabsSlotRenderOptions) {
  return (
    <MotionScope key={descriptor.route.key} isActive={options.isFocused}>
      {defaultTabsSlotRender(descriptor, options)}
    </MotionScope>
  );
}

/** Frame around every route: stage, navigation, language toggle and safe-area padding. */
export function AppShell() {
  // `NavigationContent` keeps its identity while the route changes, so a compiler-memoized element
  // would never show the new tab.
  'use no memo';

  const { NavigationContent } = useTabsWithTriggers({ triggers, backBehavior: 'history' });
  const { top, right, bottom, left } = useSafeAreaInsets();
  const tabBarInset = useTabBarInset();
  const hasRail = useLayoutMode() === 'sidebar';

  const safeAreaPadding = { paddingTop: top, paddingRight: right, paddingLeft: left };

  return (
    <NavigationContent>
      <View style={[styles.shell, hasRail && styles.withRail, safeAreaPadding]}>
        <Stage />
        {hasRail ? <Rail /> : <TopBar />}
        <View role="main" style={styles.content}>
          <ScreenInsetProvider value={hasRail ? bottom : tabBarInset}>
            <TabSlot style={styles.slot} renderFn={renderScreen} />
          </ScreenInsetProvider>
        </View>
        {!hasRail && <TabBar />}
      </View>
    </NavigationContent>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1 },
  withRail: { flexDirection: 'row' },
  content: { flex: 1 },
  // The slot does not shrink by default, which would push long screens past the window instead of
  // letting them scroll.
  slot: { flex: 1, minHeight: 0 },
});
