import { ScrollView, StyleSheet, View } from 'react-native';

import { LogoMark } from '@/shared/brand';
import { theme } from '@/shared/theme';

import { LanguageToggle } from './LanguageToggle';
import { Navigation } from './Navigation';

const RAIL_WIDTH = 96;
const LOGO_HEIGHT = 44;

/** Scrolls on its own when the window is too short, so every control stays reachable. */
export function Rail() {
  return (
    <ScrollView style={styles.rail} contentContainerStyle={styles.content}>
      <LogoMark height={LOGO_HEIGHT} />
      <View style={styles.navigation}>
        <Navigation layoutMode="sidebar" />
      </View>
      <LanguageToggle />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rail: { flexGrow: 0, flexShrink: 0, width: RAIL_WIDTH },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  navigation: { alignSelf: 'stretch', paddingRight: theme.spacing.sm },
});
