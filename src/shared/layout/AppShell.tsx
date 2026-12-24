import { TabSlot, useTabsWithTriggers } from 'expo-router/ui';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { theme } from '@/shared/theme';

import { navigationItems } from './navigationItems';
import { Sidebar } from './Sidebar';
import { TabBar } from './TabBar';
import { TopBar } from './TopBar';
import { useLayoutMode } from './useLayoutMode';

const triggers = navigationItems.map(({ name, href }) => ({
  type: 'internal' as const,
  name,
  href,
}));

/** Frame around every route: navigation, language toggle and safe-area padding. */
export function AppShell() {
  // `NavigationContent` keeps its identity while the route changes, so a compiler-memoized element
  // would never show the new tab.
  'use no memo';

  const { NavigationContent } = useTabsWithTriggers({ triggers, backBehavior: 'history' });
  const { top, right, bottom, left } = useSafeAreaInsets();
  const hasSidebar = useLayoutMode() === 'sidebar';

  // The tab bar reaches the bottom edge and pads itself.
  const safeAreaPadding = {
    paddingTop: top,
    paddingRight: right,
    paddingBottom: hasSidebar ? bottom : 0,
    paddingLeft: left,
  };

  return (
    <NavigationContent>
      <View style={[styles.shell, hasSidebar && styles.withSidebar, safeAreaPadding]}>
        {hasSidebar ? <Sidebar /> : <TopBar />}
        <View role="main" style={styles.content}>
          <TabSlot style={styles.slot} />
        </View>
        {!hasSidebar && <TabBar />}
      </View>
    </NavigationContent>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: theme.colors.cream },
  withSidebar: { flexDirection: 'row' },
  content: { flex: 1 },
  // The slot does not shrink by default, which would push long screens past the window instead of
  // letting them scroll.
  slot: { flex: 1, minHeight: 0 },
});
