import { StyleSheet, View } from 'react-native';

import { theme } from '@/shared/theme';

import { Brand } from './Brand';
import { LanguageToggle } from './LanguageToggle';

/** Holds what the sidebar shows besides navigation when the window is too narrow for one. */
export function TopBar() {
  return (
    <View style={styles.bar}>
      <Brand />
      <LanguageToggle />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
  },
});
