import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { theme } from '@/shared/theme';

import { NavigationLinks } from './NavigationLinks';

export function TabBar() {
  const { bottom } = useSafeAreaInsets();
  return <NavigationLinks layoutMode="tabs" style={[styles.bar, { paddingBottom: bottom }]} />;
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: theme.colors.line,
    backgroundColor: theme.colors.paper,
  },
});
