import { StyleSheet } from 'react-native';

import { theme } from '@/shared/theme';
import { Text } from '@/shared/ui';

const BRAND_NAME = 'Fretmate';

export function Brand() {
  return <Text style={styles.brand}>{BRAND_NAME}</Text>;
}

const styles = StyleSheet.create({
  brand: { fontFamily: theme.fonts.heading, fontSize: theme.fontSizes.xl, lineHeight: 32 },
});
