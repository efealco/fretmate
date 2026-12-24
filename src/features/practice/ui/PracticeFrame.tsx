import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useLayoutMode } from '@/shared/device';
import { theme } from '@/shared/theme';

interface PracticeFrameProps {
  hero: ReactNode;
  children?: ReactNode;
}

/** The practice under way above, or on wide windows beside, what has been practised so far. */
export function PracticeFrame({ hero, children }: PracticeFrameProps) {
  const isWide = useLayoutMode() === 'sidebar';
  return (
    <View style={isWide ? styles.sideBySide : styles.stacked}>
      <View style={isWide && styles.heroColumn}>{hero}</View>
      <View style={[styles.log, isWide && styles.logColumn]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  stacked: { gap: theme.spacing.lg },
  sideBySide: { flexDirection: 'row', alignItems: 'flex-start', gap: theme.spacing.xxl },
  heroColumn: { flex: 1 },
  log: { gap: theme.spacing.xl },
  logColumn: { flex: 1 },
});
