import { StyleSheet, View } from 'react-native';

import { LogoMark, Wordmark } from '@/shared/brand';
import { theme } from '@/shared/theme';

import { LanguageToggle } from './LanguageToggle';

const LOGO_HEIGHT = 28;
const NAME_HEIGHT = 15;

/** Holds what the rail shows besides navigation when the window is too narrow for one. */
export function TopBar() {
  return (
    <View style={styles.bar}>
      <View style={styles.brand}>
        <LogoMark height={LOGO_HEIGHT} />
        <Wordmark height={NAME_HEIGHT} />
      </View>
      <LanguageToggle />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: theme.spacing.lg,
    paddingRight: theme.spacing.md,
    paddingTop: theme.spacing.xs,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
});
