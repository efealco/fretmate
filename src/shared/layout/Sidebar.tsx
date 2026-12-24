import { ScrollView, StyleSheet } from 'react-native';

import { theme } from '@/shared/theme';

import { Brand } from './Brand';
import { LanguageToggle } from './LanguageToggle';
import { NavigationLinks } from './NavigationLinks';

const SIDEBAR_WIDTH = 240;

/** Scrolls on its own when the window is too short, so every control stays reachable. */
export function Sidebar() {
  return (
    <ScrollView style={styles.sidebar} contentContainerStyle={styles.content}>
      <Brand />
      <NavigationLinks layoutMode="sidebar" style={styles.links} />
      <LanguageToggle />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    flexGrow: 0,
    flexShrink: 0,
    width: SIDEBAR_WIDTH,
    borderRightWidth: 1,
    borderRightColor: theme.colors.line,
    backgroundColor: theme.colors.paper,
  },
  content: { flexGrow: 1, padding: theme.spacing.lg, gap: theme.spacing.xl },
  links: { flexGrow: 1, gap: theme.spacing.xs },
});
